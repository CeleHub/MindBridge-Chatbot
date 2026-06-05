import random
import re

class ManualEngine:
    """
    A rule-based AI engine for mental health triage.
    This serves as a Tier 3 fallback when both Gemini and Groq APIs are unavailable.
    It demonstrates manually coded logic for academic credit.
    """
    
    def __init__(self):
        # Keyword mappings to CBT-based responses
        self.rules = {
            r"(?i)(suicide|die|kill myself|harm myself|end it all)": [
                "I hear how much pain you're in, and I want you to know that you're not alone. Because I'm very concerned about your safety, please reach out to the Mentally Aware Nigeria Initiative (MANI) at 0809 111 6264, or the SURPIN toll-free crisis line at 0800 078 7746. You can also contact Mountain Top University's Medical Centre or Student Support Unit (+234 805 345 7707) immediately.",
                "It sounds like things are incredibly heavy right now. I'm a bot and can't provide the level of crisis support you deserve. Please call a Nigerian national crisis hotline right now (such as MANI at 0809 111 6264 or SURPIN at 0800 078 7746), or contact the MTU Medical Centre/Student Support Unit immediately. People want to support you."
            ],
            r"(?i)(depressed|sad|unhappy|miserable|crying)": [
                "I'm sorry you're feeling this way. It sounds like you're carrying a lot right now. Have you noticed any specific thoughts that are making you feel this way?",
                "It's okay to not be okay. When we feel depressed, our brains often filter out the good things. Can we try to identify one small thing that felt manageable today?",
                "I hear your sadness. It takes courage to admit these feelings. Let's focus on just breathing for a moment. Would you like to try a quick mindfulness exercise?"
            ],
            r"(?i)(anxious|worried|nervous|panic|stress|exam|deadline)": [
                "Academic pressure can be overwhelming. It sounds like your mind is racing. Can we try the 5-4-3-2-1 grounding technique together?",
                "Anxiety often tells us that things are more dangerous than they actually are. Let's look at the facts: what is one small step you can take toward your deadline right now?",
                "I hear the worry in your voice. It's very common for students to feel this way. Remember to be kind to yourself—you are doing your best with a heavy workload."
            ],
            r"(?i)(lonely|alone|no one cares|nobody loves)": [
                "Feeling isolated is incredibly hard, especially at university. Even though I'm an AI, I'm here to listen. Are there any student clubs or groups you've thought about joining?",
                "It sounds like you're feeling disconnected. Sometimes our thoughts tell us that we're alone even when others do care. Is there one person you feel safe reaching out to today?"
            ],
            r"(?i)(thank|thanks|good|helpful)": [
                "You're very welcome. I'm glad I could provide a space for you to talk.",
                "I'm happy that was helpful. Remember, I'm here 24/7 whenever you need a moment to reflect."
            ]
        }
        
        # Default responses if no keywords match
        self.defaults = [
            "I'm listening. Could you tell me more about what's going on in your mind?",
            "I see. How does that make you feel specifically?",
            "That sounds like a lot to handle. What do you think would be the most helpful thing for you right now?",
            "I appreciate you sharing that with me. It sounds significant. Can you elaborate?"
        ]

    def get_fallback_response(self, message, emotion):
        """
        Scans the message for keywords and returns a rule-based response.
        Injects the predicted emotion into the logic.
        """
        # 1. Check for high-priority crisis keywords
        for pattern, responses in self.rules.items():
            if re.search(pattern, message):
                return random.choice(responses)
        
        # 2. Use the ML model's predicted emotion to pick a category
        if emotion == "Anxiety" or emotion == "Stress":
            return random.choice(self.rules[r"(?i)(anxious|worried|nervous|panic|stress|exam|deadline)"])
        elif emotion == "Depression":
            return random.choice(self.rules[r"(?i)(depressed|sad|unhappy|miserable|crying)"])
            
        # 3. Fallback to default neutral responses
        return random.choice(self.defaults)
