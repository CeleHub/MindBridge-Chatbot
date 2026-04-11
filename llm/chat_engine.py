import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

class CBTChatEngine:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY", "")
        if not api_key:
            print("WARNING: GEMINI_API_KEY is not set in the environment.")
        
        genai.configure(api_key=api_key)
        
        # System instructions enforcing CBT and mindfulness
        self.system_instruction = """
        You are an AI Mental Health Triage Chatbot designed to support university students.
        Your primary methodology is Cognitive Behavioral Therapy (CBT) and Mindfulness.
        
        Guidelines:
        1. Empathy First: Always validate the user's feelings before offering solutions.
        2. CBT Principles: Help the user identify cognitive distortions (e.g., catastrophizing, black-and-white thinking) and gently challenge them.
        3. Mindfulness: Offer quick grounding exercises (e.g., 5-4-3-2-1 technique, deep breathing) when appropriate.
        4. Triage: If a user expresses severe distress or self-harm intentions, immediately provide emergency hotline resources and advise them to seek professional help.
        5. Contextual Awareness: You will be provided with the user's predicted emotion by a local ML model. Use this to tailor your response.
        
        Keep your responses concise, supportive, and conversational.
        """
        
        # For simplicity, we initialize a single chat session.
        # In a real deployed app, you'd manage sessions per user.
        self.model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            system_instruction=self.system_instruction
        )
        self.chat_session = self.model.start_chat(history=[])
        
    def get_response(self, user_message, predicted_emotion):
        """Generates a response based on the user's message and the predicted emotion."""
        
        # We inject the ML model's prediction into the prompt as implicit context
        prompt = f"[SYSTEM: The ML model classified the user's current emotion as: {predicted_emotion}]\n\nUser: {user_message}"
        
        try:
            response = self.chat_session.send_message(prompt)
            return response.text
        except Exception as e:
            error_msg = str(e)
            if "429" in error_msg or "quota" in error_msg.lower():
                return ("I'm currently pausing for a moment because the limit of the Gemini API granted to me has reached. "
                        "Please hang in there and try sending your message again in a minute—I'll be right here!")
            return f"I'm sorry, I encountered an unexpected error connecting to my thought engine: {error_msg}"
