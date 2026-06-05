from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ml.predictor import EmotionPredictor
from llm.chat_engine import CBTChatEngine
import os

app = FastAPI(title="MindBridge Chatbot API")

# Configure CORS so React (running on 5173 or any port) can access it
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
    print(f"Error loading models on startup: {e}")
    # We will raise on endpoint access if loading failed

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    engine: str
    emotion: str
    probabilities: dict
    explanation: list

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
        
    try:
        # 1. Prediction & Probabilities
        emotion, probabilities = predictor.predict(request.message)
        
        # 2. Get LLM response
        response_text, engine_name = chat_engine.get_response(request.message, emotion)
        
        # 3. LIME explanation weights
        explanation = predictor.explain_json(request.message)
        
        return ChatResponse(
            response=response_text,
            engine=engine_name,
            emotion=emotion,
            probabilities=probabilities,
            explanation=explanation
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/status")
async def status():
    return {"status": "ok", "project": "MindBridge Chatbot"}
