import os
import json
import google.generativeai as genai
from groq import Groq
from dotenv import load_dotenv
from llm.manual_engine import ManualEngine

load_dotenv()

class CBTChatEngine:
    def __init__(self):
        # Load multiple keys from GEMINI_API_KEYS (comma separated list) or GEMINI_API_KEY
        gemini_keys_str = os.getenv("GEMINI_API_KEYS", "")
        if gemini_keys_str:
            self.gemini_keys = [k.strip() for k in gemini_keys_str.split(",") if k.strip()]
        else:
            self.gemini_keys = []
            
        single_key = os.getenv("GEMINI_API_KEY", "")
        if single_key and single_key not in self.gemini_keys:
            self.gemini_keys.append(single_key)
            
        self.current_key_idx = 0
        groq_key = os.getenv("GROQ_API_KEY", "")
        
        # System instructions enforcing CBT, emotion categorization, and trigger weights
        self.system_instruction = """
        You are MindBridge Chatbot, an AI Mental Health Triage Chatbot designed strictly to support students of Mountain Top University (MTU) in Nigeria.
        Your primary methodology is Cognitive Behavioral Therapy (CBT) and Mindfulness.
        
        You perform two tasks for every user message:
        1. Emotion Classification: Analyze the user's message and predict their primary emotional state out of: 'Anxiety', 'Depression', 'Stress', 'Neutral'.
        2. CBT Response: Formulate an empathetic, conversational reply according to CBT and mindfulness principles.
        
        Guidelines:
        1. Empathy First: Always validate the user's feelings before offering solutions.
        2. CBT Principles: Help the user identify cognitive distortions and gently challenge them.
        3. MTU Context: If they refer to coursework, hostel life, Prayer City, or student affairs, keep in mind they are students at Mountain Top University.
        4. Triage: If a user expresses severe distress, remind them of official MTU student support services (MTU Support Desk: +234 805 345 7707, ODeL Center: +234 810 367 5081, support@mtu.edu.ng) or Nigerian national crisis numbers like MANI (0809 111 6264) or SURPIN (0800 078 7746).
        
        Response Format:
        You must return a JSON object with the following structure:
        {
          "emotion": "Anxiety" | "Depression" | "Stress" | "Neutral",
          "probabilities": {
            "Anxiety": float,
            "Depression": float,
            "Stress": float,
            "Neutral": float
          },
          "explanation": [
            {
              "word": string, // A key word from the user's input message that strongly contributed to this emotion classification
              "weight": float // A float score between -1.0 and 1.0 showing feature importance (positive for supporting the emotion, negative for countering it)
            }
          ],
          "response": string // Your empathetic, conversational CBT reply
        }
        
        Note: The sum of probabilities for the four emotions must be close to 1.0. Include up to 6 key words in the explanation list.
        """
        
        # Initialize Gemini client
        self._init_gemini_client()
        
        # Initialize Groq
        self.groq_client = None
        if groq_key:
            self.groq_client = Groq(api_key=groq_key)
            
        # Initialize Manual Engine
        self.manual_engine = ManualEngine()
        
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
                model_name="gemini-2.5-flash",
                system_instruction=self.system_instruction,
                generation_config={"response_mime_type": "application/json"}
            )
            self.chat_session = self.gemini_model.start_chat(history=history or [])
            return True
        except Exception as e:
            print(f"Error configuring Gemini with key index {self.current_key_idx}: {e}")
            return False
        
    def get_response_json(self, prompt, user_message):
        """
        Queries the LLM requesting structured JSON output (emotion, probabilities, explanation, response).
        If the primary LLM fails, rotates key and retries. If all fail, falls back to Groq/Llama 3 or Manual offline logic.
        returns a dictionary with keys: response, engine, emotion, probabilities, explanation
        """
        # --- TIER 1: GEMINI WITH ROTATION ---
        num_keys = len(self.gemini_keys)
        for attempt in range(max(1, num_keys)):
            if not self.gemini_keys:
                break
                
            try:
                if not hasattr(self, "chat_session") or self.chat_session is None:
                    self._init_gemini_client()
                
                response = self.chat_session.send_message(prompt)
                data = json.loads(response.text.strip())
                if "emotion" in data and "response" in data and "probabilities" in data and "explanation" in data:
                    return {
                        "response": data["response"],
                        "engine": f"Gemini (Primary AI - Key {self.current_key_idx + 1})",
                        "emotion": data["emotion"],
                        "probabilities": data["probabilities"],
                        "explanation": data["explanation"]
                    }
            except Exception as e:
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
            
        # --- TIER 2: GROQ (Llama 3 JSON mode) ---
        if self.groq_client:
            try:
                chat_completion = self.groq_client.chat.completions.create(
                    messages=[
                        {"role": "system", "content": self.system_instruction},
                        {"role": "user", "content": prompt}
                    ],
                    model="llama-3.3-70b-versatile",
                    response_format={"type": "json_object"}
                )
                res_text = chat_completion.choices[0].message.content
                data = json.loads(res_text.strip())
                if "emotion" in data and "response" in data and "probabilities" in data and "explanation" in data:
                    return {
                        "response": data["response"],
                        "engine": "Groq (Backup AI)",
                        "emotion": data["emotion"],
                        "probabilities": data["probabilities"],
                        "explanation": data["explanation"]
                    }
            except Exception as e2:
                print(f"Groq Level 2 Error: {e2}")
                
        # --- TIER 3: LOCAL OFFLINE RULES FALLBACK ---
        emotion = "Neutral"
        msg_lower = user_message.lower()
        if any(w in msg_lower for w in ["anxious", "worry", "stress", "exam", "deadline", "scared", "nervous"]):
            emotion = "Anxiety"
        elif any(w in msg_lower for w in ["depressed", "sad", "unhappy", "miserable", "cry", "hopeless"]):
            emotion = "Depression"
        elif any(w in msg_lower for w in ["stress", "overwhelm", "pressure", "tired", "heavy"]):
            emotion = "Stress"
            
        probabilities = {
            "Anxiety": 0.7 if emotion == "Anxiety" else 0.1,
            "Depression": 0.7 if emotion == "Depression" else 0.1,
            "Stress": 0.7 if emotion == "Stress" else 0.1,
            "Neutral": 0.7 if emotion == "Neutral" else 0.1
        }
        total = sum(probabilities.values())
        probabilities = {k: v / total for k, v in probabilities.items()}
        
        words = [w.strip(".,!?") for w in user_message.split() if len(w.strip(".,!?")) > 3]
        explanation = [{"word": w[:15], "weight": 0.45} for w in words][:4]
        if not explanation:
            explanation = [{"word": "message", "weight": 0.1}]
            
        fallback_text = self.manual_engine.get_fallback_response(user_message, emotion)
        
        return {
            "response": fallback_text,
            "engine": "Manual Engine (Local Offline AI)",
            "emotion": emotion,
            "probabilities": probabilities,
            "explanation": explanation
        }
