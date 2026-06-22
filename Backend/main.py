from fastapi import FastAPI, HTTPException, BackgroundTasks, Query, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List
import os
import time
import google.generativeai as genai
from dotenv import load_dotenv

from llm.chat_engine import CBTChatEngine
import database as db

load_dotenv()

app = FastAPI(title="MindBridge Chatbot API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), 'data', 'uploads')
os.makedirs(UPLOAD_DIR, exist_ok=True)
@app.get("/uploads/{filename}")
async def get_uploaded_audio(filename: str):
    try:
        audio_data = db.get_voice_note(filename)
        if audio_data:
            from fastapi.responses import Response
            media_type = "audio/webm"
            if filename.endswith(".wav"):
                media_type = "audio/wav"
            elif filename.endswith(".mp3"):
                media_type = "audio/mpeg"
            return Response(content=audio_data, media_type=media_type)
    except Exception as e:
        print(f"Error reading voice note from database: {e}")
        
    file_path = os.path.join(UPLOAD_DIR, filename)
    if os.path.exists(file_path):
        from fastapi.responses import FileResponse
        return FileResponse(file_path)
        
    raise HTTPException(status_code=404, detail="Audio file not found")

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Initialize models
try:
    chat_engine = CBTChatEngine()
except Exception as e:
    print(f"Error loading models: {e}")

# Configure Gemini for background summarization
gemini_key = os.getenv("GEMINI_API_KEY", "")
if gemini_key:
    genai.configure(api_key=gemini_key)

# --- Background Task: Summarize Case File (AI Memory) ---

def update_user_case_summary_bg(user_id: int, conversation_id: int):
    try:
        # 1. Fetch transcript
        messages = db.get_messages(conversation_id)
        if not messages:
            return
            
        transcript = ""
        for m in messages:
            role_lbl = "User" if m['role'] == 'user' else "Assistant"
            transcript += f"{role_lbl}: {m['content']}\n"
            
        # 2. Fetch existing summary
        existing_summary = db.get_case_summary(user_id)
        
        # 3. Request Gemini to summarize
        prompt = f"""
        You are an AI clinical supervisor analyzing a chat log of a student using the MindBridge CBT Chatbot.
        Here is the student's existing case summary:
        {existing_summary if existing_summary else "No previous summary exists."}

        Here is the recent conversation transcript:
        {transcript}

        Based on the new conversation, update the case summary. Keep it extremely concise (maximum 3 bullet points, under 80 words total) and focus ONLY on:
        1. Key triggers identified (e.g., exams, loneliness).
        2. Cognitive distortions noted (e.g., catastrophizing).
        3. Coping strategies that worked.

        Output ONLY the updated bulleted summary. Do not write intros or outros.
        Do NOT use markdown formatting (such as double asterisks '**' or raw asterisks '*'). Use simple text labels (e.g., 'Key Triggers:') and plain text bullets with '• ' for each item.
        """
        
        model = genai.GenerativeModel(model_name="gemini-flash-latest")
        response = model.generate_content(prompt)
        updated_summary = response.text.strip()
        
        if updated_summary:
            db.save_case_summary(user_id, updated_summary)
            print(f"Case summary successfully updated for user {user_id}")
            
    except Exception as e:
        print(f"Error in background case summarization: {e}")

def generate_conversation_title(message: str) -> str:
    try:
        # Use currently active key from CBTChatEngine
        if hasattr(chat_engine, "gemini_keys") and chat_engine.gemini_keys:
            key = chat_engine.gemini_keys[chat_engine.current_key_idx]
            genai.configure(api_key=key)
            
        prompt = f"""
        Generate a short, concise, and catchy title for a chat conversation that begins with the following message.
        The title must be between 2 to 4 words.
        Do not use quotation marks, punctuation, or introductory phrases.
        
        User Message: {message}
        
        Title:
        """
        
        model = genai.GenerativeModel(model_name="gemini-flash-latest")
        response = model.generate_content(prompt)
        title = response.text.strip().replace('"', '').replace("'", "")
        # Limit length just in case
        if not title or len(title) > 40:
            title = message[:30] + ("..." if len(message) > 30 else "")
        return title
    except Exception as e:
        print(f"Error generating chat title: {e}")
        return message[:30] + ("..." if len(message) > 30 else "")

# --- Pydantic Models ---

class RegisterRequest(BaseModel):
    username: str
    password: str
    first_name: str

class LoginRequest(BaseModel):
    username: str
    password: str

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None
    user_id: Optional[int] = None

class ChatResponse(BaseModel):
    response: str
    engine: str
    emotion: str
    probabilities: dict
    explanation: list
    conversation_id: Optional[int] = None
    conversation_title: Optional[str] = None
    transcript: Optional[str] = None
    audio_path: Optional[str] = None

class ConvCreateRequest(BaseModel):
    user_id: int
    title: str

class JournalSaveRequest(BaseModel):
    user_id: int
    title: str
    content: str
    journal_id: Optional[int] = None

# --- API Endpoints ---

@app.api_route("/", methods=["GET", "HEAD"])
async def root():
    return {"status": "ok", "message": "MindBridge Chatbot API is running"}

@app.api_route("/api/status", methods=["GET", "HEAD"])
async def status():
    return {"status": "ok", "project": "MindBridge Chatbot"}


# 1. Auth Endpoints

@app.post("/api/auth/register")
async def register(request: RegisterRequest):
    if not request.username.strip() or not request.password.strip() or not request.first_name.strip():
        raise HTTPException(status_code=400, detail="All fields are required")
    username_lower = request.username.strip().lower()
    if not username_lower.endswith('@mtu.edu.ng'):
        raise HTTPException(status_code=400, detail="Access restricted. Please use a valid MTU student email address ending with @mtu.edu.ng")
    user_id = db.register_user(username_lower, request.password, request.first_name)
    if not user_id:
        raise HTTPException(status_code=400, detail="Email is already registered")
    return {"id": user_id, "username": username_lower, "first_name": request.first_name}

@app.post("/api/auth/login")
async def login(request: LoginRequest):
    username_lower = request.username.strip().lower()
    if not username_lower.endswith('@mtu.edu.ng'):
        raise HTTPException(status_code=400, detail="Access restricted. Please use a valid MTU student email address ending with @mtu.edu.ng")
    user = db.authenticate_user(username_lower, request.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return user

# 2. Conversation Endpoints

@app.post("/api/conversations")
async def create_conversation(request: ConvCreateRequest):
    conv_id = db.create_conversation(request.user_id, request.title)
    return {"id": conv_id, "title": request.title}

@app.get("/api/conversations")
async def list_conversations(user_id: int = Query(...)):
    convs = db.get_conversations(user_id)
    return convs

@app.get("/api/conversations/{id}")
async def get_conversation(id: int, user_id: int = Query(...)):
    # Verify ownership or load
    messages = db.get_messages(id)
    return messages

# 3. Chat Endpoint (Refactored with context memory)

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, background_tasks: BackgroundTasks):
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
        
    try:
        # A. Retrieve user profile case history if logged in
        prompt = ""
        if request.user_id:
            summary = db.get_case_summary(request.user_id)
            if summary:
                # Prepend clinical history context
                prompt += f"[USER CASE HISTORY SUMMARY:\n{summary}]\n\n"
        
        prompt += f"User message: {request.message}"
        
        # B. Generate LLM Response using unified structured JSON engine
        result = chat_engine.get_response_json(prompt, request.message)
        
        response_text = result["response"]
        engine_name = result["engine"]
        emotion = result["emotion"]
        probabilities = result["probabilities"]
        explanation = result["explanation"]
        
        # C. Save to DB logs if session is active
        conv_id = request.conversation_id
        title = None
        if not conv_id:
            title = generate_conversation_title(request.message)
            if request.user_id:
                conv_id = db.create_conversation(request.user_id, title)
            
        if request.user_id:
            # Save user prompt
            db.save_message(conv_id, "user", request.message, "Client Input", emotion)
            # Save assistant reply
            db.save_message(conv_id, "assistant", response_text, engine_name, emotion)
            
            # Queue background task to update user case file summary
            background_tasks.add_task(update_user_case_summary_bg, request.user_id, conv_id)
            
        return ChatResponse(
            response=response_text,
            engine=engine_name,
            emotion=emotion,
            probabilities=probabilities,
            explanation=explanation,
            conversation_id=conv_id,
            conversation_title=title
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat/audio", response_model=ChatResponse)
async def chat_audio(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    conversation_id: Optional[int] = Form(None),
    user_id: Optional[int] = Form(None)
):
    try:
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        filename = f"{int(time.time() * 1000)}.webm"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        audio_bytes = await file.read()
        with open(file_path, "wb") as f:
            f.write(audio_bytes)
            
        # Save to database for persistence across ephemeral container restarts
        db.save_voice_note(filename, audio_bytes)
            
        audio_path_url = f"/uploads/{filename}"
        
        prompt = ""
        if user_id:
            summary = db.get_case_summary(user_id)
            if summary:
                prompt += f"[USER CASE HISTORY SUMMARY:\n{summary}]\n\n"
        
        prompt += """
        Analyze the attached audio file.
        Your tasks:
        1. Transcribe the audio message exactly word-for-word. Place this transcription in the "transcript" key of the JSON response.
        2. Perform Emotion Classification on the transcript (predict primary emotion, top 5 probabilities, and feature weights).
        3. Formulate an empathetic, conversational CBT reply.
        
        Ensure your JSON response contains the "transcript" key alongside the other keys ("emotion", "probabilities", "explanation", "response").
        """
        
        result = chat_engine.get_response_audio(audio_bytes, file.content_type or "audio/webm", prompt)
        
        response_text = result["response"]
        engine_name = result["engine"]
        emotion = result["emotion"]
        probabilities = result["probabilities"]
        explanation = result["explanation"]
        transcript = result.get("transcript", "Audio Message")
        
        conv_id = conversation_id
        title = None
        
        db_user_message_content = f"[AUDIO_NOTE] {audio_path_url}|{transcript}"
        
        if not conv_id:
            title = generate_conversation_title(transcript)
            if user_id:
                conv_id = db.create_conversation(user_id, title)
                
        if user_id:
            db.save_message(conv_id, "user", db_user_message_content, "Client Input", emotion)
            db.save_message(conv_id, "assistant", response_text, engine_name, emotion)
            background_tasks.add_task(update_user_case_summary_bg, user_id, conv_id)
            
        return ChatResponse(
            response=response_text,
            engine=engine_name,
            emotion=emotion,
            probabilities=probabilities,
            explanation=explanation,
            conversation_id=conv_id,
            conversation_title=title,
            transcript=transcript,
            audio_path=audio_path_url
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# 4. Profile / Case Memory Endpoint

@app.get("/api/profile")
async def get_profile(user_id: int = Query(...)):
    summary = db.get_case_summary(user_id)
    return {"summary": summary}

# 5. Journal Endpoints

@app.post("/api/journals")
async def save_journal(request: JournalSaveRequest):
    j_id = db.save_journal_entry(request.user_id, request.title, request.content, request.journal_id)
    return {"id": j_id, "title": request.title}

@app.get("/api/journals")
async def list_journals(user_id: int = Query(...)):
    journals = db.get_journals(user_id)
    return journals

@app.delete("/api/journals/{id}")
async def delete_journal(id: int, user_id: int = Query(...)):
    db.delete_journal_entry(user_id, id)
    return {"status": "ok"}
