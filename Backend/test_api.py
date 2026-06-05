import unittest
from fastapi.testclient import TestClient
from main import app

class TestMindBridgeAPI(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_status_endpoint(self):
        response = self.client.get("/api/status")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "project": "MindBridge Chatbot"})

    def test_chat_endpoint(self):
        from unittest.mock import MagicMock
        from main import chat_engine
        
        # Mock responses
        mock_resp = MagicMock()
        mock_resp.text = '{"emotion": "Anxiety", "probabilities": {"Anxiety": 0.7, "Stress": 0.1, "Neutral": 0.08, "Vulnerable": 0.07, "Apprehensive": 0.05}, "explanation": [{"word": "worried", "weight": 0.8}], "response": "I hear you are worried."}'
        
        # Save original chat_session and keys
        original_session = getattr(chat_engine, "chat_session", None)
        original_keys = chat_engine.gemini_keys.copy() if hasattr(chat_engine, "gemini_keys") else []
        
        try:
            mock_session = MagicMock()
            mock_session.send_message.return_value = mock_resp
            mock_session.history = []
            chat_engine.chat_session = mock_session
            chat_engine.gemini_keys = ["mock_key"]
            
            payload = {"message": "I am so worried about failing my exam tomorrow."}
            response = self.client.post("/api/chat", json=payload)
            self.assertEqual(response.status_code, 200)
            
            data = response.json()
            self.assertIn("response", data)
            self.assertIn("engine", data)
            self.assertIn("emotion", data)
            self.assertIn("probabilities", data)
            self.assertIn("explanation", data)
            
            # Verify prediction is Anxiety
            self.assertEqual(data["emotion"], "Anxiety")
            # Verify explanation weights exist and are structured
            self.assertGreater(len(data["explanation"]), 0)
            first_weight = data["explanation"][0]
            self.assertIn("word", first_weight)
            self.assertIn("weight", first_weight)
        finally:
            chat_engine.chat_session = original_session
            chat_engine.gemini_keys = original_keys

    def test_gemini_key_rotation(self):
        from llm.chat_engine import CBTChatEngine
        from unittest.mock import MagicMock
        import unittest.mock as mock
        
        engine = CBTChatEngine()
        
        # Set up keys: first two are invalid, third is valid
        engine.gemini_keys = ["invalid_key_1", "invalid_key_2", "valid_key"]
        engine.current_key_idx = 0
        engine._init_gemini_client()
        
        def mock_start_chat(history=None):
            mock_session = MagicMock()
            
            def mock_send_message(prompt):
                if engine.current_key_idx < 2:
                    # Simulate API Key Failure / Rate Limit / Error
                    raise Exception("API key not valid or rate limit reached")
                else:
                    # Succeed on the third key (index 2)
                    mock_resp = MagicMock()
                    mock_resp.text = '{"emotion": "Neutral", "probabilities": {"Neutral": 0.6, "Peaceful": 0.15, "Calm": 0.1, "Content": 0.1, "Optimistic": 0.05}, "explanation": [{"word": "hello", "weight": 0.1}], "response": "Empathetic reply"}'
                    return mock_resp
                    
            mock_session.send_message.side_effect = mock_send_message
            mock_session.history = history or []
            return mock_session
            
        with mock.patch("google.generativeai.GenerativeModel.start_chat", side_effect=mock_start_chat):
            res = engine.get_response_json("Hello", "Hello")
            
        # The key index should have rotated to index 2 (the first valid key)
        self.assertEqual(engine.current_key_idx, 2)
        self.assertIn("response", res)
        # The engine name should reflect key 3 (which corresponds to key index 2)
        self.assertEqual(res["engine"], "Gemini (Primary AI - Key 3)")

if __name__ == "__main__":
    unittest.main()
