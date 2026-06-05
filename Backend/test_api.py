import unittest
from fastapi.testclient import TestClient
from main import app

class TestMindBridgeAPI(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_status_endpoint(self):
        response = self.client.get("/api/status")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "project": "MTU MindBridge Chatbot"})

    def test_chat_endpoint(self):
        # A test prompt that should be anxious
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
        # Verify LIME explanation weights exist and are structured
        self.assertGreater(len(data["explanation"]), 0)
        first_weight = data["explanation"][0]
        self.assertIn("word", first_weight)
        self.assertIn("weight", first_weight)

if __name__ == "__main__":
    unittest.main()
