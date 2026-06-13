import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from pydantic import BaseModel
from typing import List, Dict

load_dotenv()

class ExplanationItem(BaseModel):
    word: str
    weight: float

class CBTChatResponse(BaseModel):
    emotion: str
    probabilities: Dict[str, float]
    explanation: List[ExplanationItem]
    response: str
    transcript: str

class CBTChatEngine:
    def __init__(self):
        # Load multiple keys from GEMINI_API_KEYS (comma separated list) or GEMINI_API_KEY
        gemini_keys_str = os.getenv("GEMINI_API_KEYS", "")
        print(f"DIAGNOSTIC: Raw GEMINI_API_KEYS from env: {repr(gemini_keys_str)}")
        if gemini_keys_str:
            self.gemini_keys = [k.strip() for k in gemini_keys_str.split(",") if k.strip()]
        else:
            self.gemini_keys = []
            
        single_key = os.getenv("GEMINI_API_KEY", "")
        print(f"DIAGNOSTIC: Raw GEMINI_API_KEY from env: {repr(single_key)}")
        if single_key and single_key not in self.gemini_keys:
            self.gemini_keys.append(single_key)
            
        print(f"DIAGNOSTIC: Final self.gemini_keys list: {self.gemini_keys}")
        self.current_key_idx = 0
        
        # System instructions enforcing CBT, emotion categorization, and trigger weights
        self.system_instruction = """
        You are MindBridge Chatbot, an AI Mental Health Triage Chatbot designed strictly to support students of Mountain Top University (MTU) in Nigeria.
        Your primary methodology is Cognitive Behavioral Therapy (CBT).
        
        You perform two tasks for every user message:
        1. Emotion Classification: Analyze the user's message and predict their primary emotional state from a broad, granular vocabulary of over 100 emotional states (e.g. 'Optimistic', 'Lonely', 'Frustrated', 'Peaceful', 'Overwhelmed', 'Nervous', 'Excited', 'Grateful', 'Exhausted', 'Insecure', 'Panicky', 'Sad', 'Angry', 'Anxious', 'Depressed', 'Stressed', 'Neutral', 'Vulnerable', etc.). Choose the single word that most precisely fits the user's current feeling.
        2. CBT Response: Formulate an empathetic, conversational reply according to CBT principles.
        
        Guidelines:
        1. Empathy First: Always validate the user's feelings before offering solutions.
        2. CBT Principles: Help the user identify cognitive distortions and gently challenge them.
        3. MTU Context: If they refer to coursework, hostel life, Prayer City, or student affairs, keep in mind they are students at Mountain Top University.
        4. Triage: If a user expresses severe distress, remind them of official MTU student support services (MTU Support Desk: +234 805 345 7707, ODeL Center: +234 810 367 5081, support@mtu.edu.ng) or Nigerian national crisis numbers like MANI (0809 111 6264) or SURPIN (0800 078 7746).
        5. Identity & Origin: If asked about who built, created, or designed you, proudly state that you were built and developed by Celestine and Murphy, final year students of Mountain Top University (MTU). If asked when this project started or when you were created, specify that it started in April 2026.
        6. Privacy & Ethics: Assure users that all chat history, private journal entries, and clinical case summaries are confidential, secure, and stored locally within MTU's secure database environment.
        7. Professional Disclaimer: Clearly state if asked that while you provide evidence-based CBT triage, you are an AI assistant and NOT a replacement for a human clinical psychologist or professional therapist.
        
        Response Format:
        You must return a JSON object with the following structure:
        {
          "emotion": string, // The single chosen primary emotional state (e.g. "Optimistic", "Frustrated", "Lonely")
          "probabilities": {
            // A dictionary containing exactly the top 5 most prominent emotional states for this message and their calculated confidence floats (0.0 to 1.0)
            "PrimaryEmotionName": float,
            "SecondEmotionName": float,
            "ThirdEmotionName": float,
            "FourthEmotionName": float,
            "FifthEmotionName": float
          },
          "explanation": [
            {
              "word": string, // A key word from the user's input message that strongly contributed to this emotion classification
              "weight": float // A float score between -1.0 and 1.0 showing feature importance (positive for supporting, negative for countering)
            }
          ],
          "response": string, // Your empathetic, conversational CBT reply
          "transcript": string // If the input contains an audio/voice note, transcribe it exactly word-for-word here. Otherwise, set this to an empty string "".
        }
        
        Note: The sum of probabilities for the top 5 emotions in the probabilities dictionary must be close to 1.0. Include up to 6 key words in the explanation list.
        """
        
        # Define manual response schema dictionary for reliable structured generation
        self.response_schema = {
            "type": "OBJECT",
            "properties": {
                "emotion": {
                    "type": "STRING",
                    "description": "The primary emotional state chosen from a granular vocabulary."
                },
                "probabilities": {
                    "type": "ARRAY",
                    "description": "The top 5 most prominent emotional states for this message and their confidence floats.",
                    "items": {
                        "type": "OBJECT",
                        "properties": {
                            "emotion": {"type": "STRING", "description": "The name of the emotional state (e.g. Anxious)."},
                            "probability": {"type": "NUMBER", "description": "Float value from 0.0 to 1.0."}
                        },
                        "required": ["emotion", "probability"]
                    }
                },
                "explanation": {
                    "type": "ARRAY",
                    "description": "Key words from user input that strongly contributed to this emotion classification.",
                    "items": {
                        "type": "OBJECT",
                        "properties": {
                            "word": {"type": "STRING"},
                            "weight": {"type": "NUMBER"}
                        },
                        "required": ["word", "weight"]
                    }
                },
                "response": {
                    "type": "STRING",
                    "description": "Empathetic CBT-oriented response."
                },
                "transcript": {
                    "type": "STRING",
                    "description": "Transcription if audio, or empty string."
                }
            },
            "required": ["emotion", "probabilities", "explanation", "response", "transcript"]
        }
        
        # Initialize Gemini client
        self._init_gemini_client()
        
    def _init_gemini_client(self, history=None):
        """
        Initializes the Gemini model and chat session with the currently selected API key.
        Resumes conversation history if provided.
        """
        if not self.gemini_keys:
            print("No Gemini API keys configured.")
            return False
            
        key = self.gemini_keys[self.current_key_idx]
        try:
            genai.configure(api_key=key)
            self.gemini_model = genai.GenerativeModel(
                model_name="gemini-flash-latest",
                system_instruction=self.system_instruction,
                generation_config={
                    "response_mime_type": "application/json",
                    "response_schema": self.response_schema
                }
            )
            self.chat_session = self.gemini_model.start_chat(history=history or [])
            return True
        except Exception as e:
            print(f"Error configuring Gemini with key index {self.current_key_idx}: {e}")
            return False
        
    def get_response_json(self, prompt, user_message):
        """
        Queries the LLM requesting structured JSON output (emotion, probabilities, explanation, response).
        If the primary LLM fails, rotates key and retries.
        returns a dictionary with keys: response, engine, emotion, probabilities, explanation
        """
        print(f"DIAGNOSTIC: get_response_json called. self.gemini_keys: {self.gemini_keys}")
        # --- TIER 1: GEMINI WITH ROTATION ---
        num_keys = len(self.gemini_keys)
        last_exception = None
        for attempt in range(max(1, num_keys)):
            if not self.gemini_keys:
                print("DIAGNOSTIC: self.gemini_keys is empty inside loop! Breaking.")
                break
                
            try:
                if not hasattr(self, "chat_session") or self.chat_session is None:
                    self._init_gemini_client()
                
                response = self.chat_session.send_message(prompt)
                print(f"DIAGNOSTIC: raw response text: {repr(response.text)}")
                data = json.loads(response.text.strip())
                print(f"DIAGNOSTIC: parsed JSON data: {data}")
                
                # Transform probabilities from array of objects to dict if necessary
                if isinstance(data.get("probabilities"), list):
                    data["probabilities"] = {
                        item["emotion"]: item["probability"]
                        for item in data["probabilities"]
                        if isinstance(item, dict) and "emotion" in item and "probability" in item
                    }
                    
                if "emotion" in data and "response" in data and "probabilities" in data and "explanation" in data:
                    return {
                        "response": data["response"],
                        "engine": f"Gemini (Primary AI - Key {self.current_key_idx + 1})",
                        "emotion": data["emotion"],
                        "probabilities": data["probabilities"],
                        "explanation": data["explanation"]
                    }
                else:
                    print("DIAGNOSTIC: Missing one of the required JSON keys!")
            except Exception as e:
                last_exception = e
                print(f"Gemini Level 1 Attempt {attempt + 1} Failed (Key Index {self.current_key_idx}): {e}")
                if num_keys > 1:
                    old_history = []
                    if hasattr(self, "chat_session") and self.chat_session is not None:
                        try:
                            old_history = self.chat_session.history
                        except Exception:
                            pass
                    
                    # Rotate index
                    self.current_key_idx = (self.current_key_idx + 1) % num_keys
                    print(f"Rotating Gemini key to index {self.current_key_idx}...")
                    self._init_gemini_client(history=old_history)
                    
        raise RuntimeError(f"All configured Gemini API keys failed. Last error: {last_exception}")

    def get_response_audio(self, audio_bytes, mime_type, prompt):
        """
        Queries the LLM with audio bytes and a text prompt requesting structured JSON output.
        JSON format includes emotion, probabilities, explanation, transcript, response.
        """
        # Set a fallback mime type if missing
        if not mime_type or '/' not in mime_type:
            mime_type = "audio/webm"
            
        num_keys = len(self.gemini_keys)
        last_exception = None
        for attempt in range(max(1, num_keys)):
            if not self.gemini_keys:
                break
                
            try:
                if not hasattr(self, "chat_session") or self.chat_session is None:
                    self._init_gemini_client()
                
                audio_part = {
                    "mime_type": mime_type,
                    "data": audio_bytes
                }
                
                response = self.chat_session.send_message([audio_part, prompt])
                data = json.loads(response.text.strip())
                
                # Transform probabilities from array of objects to dict if necessary
                if isinstance(data.get("probabilities"), list):
                    data["probabilities"] = {
                        item["emotion"]: item["probability"]
                        for item in data["probabilities"]
                        if isinstance(item, dict) and "emotion" in item and "probability" in item
                    }
                    
                if "emotion" in data and "response" in data and "probabilities" in data and "explanation" in data:
                    return {
                        "response": data["response"],
                        "engine": f"Gemini (Primary AI - Key {self.current_key_idx + 1})",
                        "emotion": data["emotion"],
                        "probabilities": data["probabilities"],
                        "explanation": data["explanation"],
                        "transcript": data.get("transcript", "Audio Message")
                    }
            except Exception as e:
                last_exception = e
                print(f"Gemini Audio Level 1 Attempt {attempt + 1} Failed (Key Index {self.current_key_idx}): {e}")
                if num_keys > 1:
                    old_history = []
                    if hasattr(self, "chat_session") and self.chat_session is not None:
                        try:
                            old_history = self.chat_session.history
                        except Exception:
                            pass
                    
                    self.current_key_idx = (self.current_key_idx + 1) % num_keys
                    print(f"Rotating Gemini key to index {self.current_key_idx}...")
                    self._init_gemini_client(history=old_history)
                    
        raise RuntimeError(f"All configured Gemini API keys failed for audio. Last error: {last_exception}")
