import os
import google.generativeai as genai
from groq import Groq
from dotenv import load_dotenv
from llm.manual_engine import ManualEngine

load_dotenv()

class CBTChatEngine:
    def __init__(self):
        gemini_key = os.getenv("GEMINI_API_KEY", "")
        groq_key = os.getenv("GROQ_API_KEY", "")
        
        # Initialize Gemini
        genai.configure(api_key=gemini_key)
        
        # System instructions enforcing CBT and mindfulness
        self.system_instruction = """
        You are MTU MindBridge Chatbot, an AI Mental Health Triage Chatbot designed strictly to support students of Mountain Top University (MTU) in Nigeria.
        Your primary methodology is Cognitive Behavioral Therapy (CBT) and Mindfulness.
        
        Guidelines:
        1. Empathy First: Always validate the user's feelings before offering solutions.
        2. CBT Principles: Help the user identify cognitive distortions and gently challenge them.
        3. MTU Context: If they refer to coursework, hostel life, Prayer City, or student affairs, keep in mind they are students at Mountain Top University.
        4. Triage: If a user expresses severe distress, remind them of official MTU student support services (MTU Support Desk: +234 805 345 7707, ODeL Center: +234 810 367 5081, support@mtu.edu.ng) or Nigerian national crisis numbers like MANI (0809 111 6264) or SURPIN (0800 078 7746).
        
        Keep your responses concise, supportive, and conversational.
        """
        
        self.gemini_model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            system_instruction=self.system_instruction
        )
        self.chat_session = self.gemini_model.start_chat(history=[])
        
        # Initialize Groq
        self.groq_client = None
        if groq_key:
            self.groq_client = Groq(api_key=groq_key)
            
        # Initialize Manual Engine
        self.manual_engine = ManualEngine()
        
    def get_response(self, user_message, predicted_emotion):
        """
        Generates a response using 3-tier fallback:
        Tier 1: Gemini (Advanced)
        Tier 2: Groq/Llama 3 (Fast backup)
        Tier 3: Manual Engine (Local rule-based)
        returns (response_text, engine_name)
        """
        
        prompt = f"[SYSTEM: The ML model classified the user's current emotion as: {predicted_emotion}]\n\nUser: {user_message}"
        
        # --- TIER 1: SEMINI ---
        try:
            response = self.chat_session.send_message(prompt)
            return response.text, "Gemini (Primary AI)"
        except Exception as e:
            error_msg = str(e)
            print(f"Gemini Level 1 Error: {error_msg}")
            
            # --- TIER 2: GROQ (Llama 3) ---
            if self.groq_client:
                try:
                    chat_completion = self.groq_client.chat.completions.create(
                        messages=[
                            {"role": "system", "content": self.system_instruction},
                            {"role": "user", "content": prompt}
                        ],
                        model="llama-3.3-70b-versatile",
                    )
                    return chat_completion.choices[0].message.content, "Groq (Backup AI)"
                except Exception as e2:
                    print(f"Groq Level 2 Error: {e2}")
            
            # --- TIER 3: MANUAL ENGINE (Local Rule-Based) ---
            fallback_text = self.manual_engine.get_fallback_response(user_message, predicted_emotion)
            return fallback_text, "Manual Engine (Local Offline AI)"
