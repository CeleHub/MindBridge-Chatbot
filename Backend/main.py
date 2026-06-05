from fastapi import FastAPI, HTTPException, BackgroundTasks, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os
import google.generativeai as genai
from dotenv import load_dotenv

from ml.predictor import EmotionPredictor
from llm.chat_engine import CBTChatEngine
import database as db

load_dotenv()

app = FastAPI(title="MTU MindBridge Chatbot API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models
try:
    predictor = EmotionPredictor()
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
        You are an AI clinical supervisor analyzing a chat log of a student using the MTU MindBridge CBT Chatbot.
        Here is the student's existing case summary:
        {existing_summary if existing_summary else "No previous summary exists."}

        Here is the recent conversation transcript:
        {transcript}

        Based on the new conversation, update the case summary. Keep it extremely concise (maximum 3 bullet points, under 80 words total) and focus ONLY on:
        1. Key triggers identified (e.g., exams, loneliness).
        2. Cognitive distortions noted (e.g., catastrophizing).
        3. Coping/mindfulness strategies that worked.

        Output ONLY the updated bulleted summary. Do not write intros or outros.
        """
        
        model = genai.GenerativeModel(model_name="gemini-2.5-flash")
        response = model.generate_content(prompt)
        updated_summary = response.text.strip()
        
        if updated_summary:
            db.save_case_summary(user_id, updated_summary)
            print(f"Case summary successfully updated for user {user_id}")
            
    except Exception as e:
        print(f"Error in background case summarization: {e}")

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

class ConvCreateRequest(BaseModel):
    user_id: int
    title: str

class JournalSaveRequest(BaseModel):
    user_id: int
    title: str
    content: str
    journal_id: Optional[int] = None

# --- API Endpoints ---

@app.get("/api/status")
async def status():
    return {"status": "ok", "project": "MTU MindBridge Chatbot"}

# 1. Auth Endpoints

@app.post("/api/auth/register")
async def register(request: RegisterRequest):
    if not request.username.strip() or not request.password.strip() or not request.first_name.strip():
        raise HTTPException(status_code=400, detail="All fields are required")
    user_id = db.register_user(request.username, request.password, request.first_name)
    if not user_id:
        raise HTTPException(status_code=400, detail="Username is already taken")
    return {"id": user_id, "username": request.username, "first_name": request.first_name}

@app.post("/api/auth/login")
async def login(request: LoginRequest):
    user = db.authenticate_user(request.username, request.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password")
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
        # A. Fetch predicted state & explainability metrics
        emotion, probabilities = predictor.predict(request.message)
        explanation = predictor.explain_json(request.message)
        
        # B. Retrieve user profile case history if logged in
        prompt = ""
        if request.user_id:
            summary = db.get_case_summary(request.user_id)
            if summary:
                # Prepend clinical history context
                prompt += f"[USER CASE HISTORY SUMMARY:\n{summary}]\n\n"
        
        prompt += f"[SYSTEM: The ML model classified the user's current emotion as: {emotion}]\n\nUser: {request.message}"
        
        # C. Generate LLM Response
        response_text, engine_name = chat_engine.get_response(prompt, emotion)
        
        # D. Save to DB logs if session is active
        conv_id = request.conversation_id
        if request.user_id:
            # If no conversation exists, create one dynamically
            if not conv_id:
                title = request.message[:30] + ("..." if len(request.message) > 30 else "")
                conv_id = db.create_conversation(request.user_id, title)
            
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
            conversation_id=conv_id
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
