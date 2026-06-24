# MindBridge 🌿
### AI-Powered Mental Health Triage & Support System for University Students

**MindBridge** is a textual and vocal conversational agent designed as a 24/7 mental health triage and support tool for university students. Grounded in **Cognitive Behavioral Therapy (CBT)** and **Mindfulness**, it provides a private, secure, and empathetic space for students to process stress, anxiety, or heavy academic workloads.

Developed as an academic research and engineering project, the technical novelty of MindBridge lies in its **Hybrid AI Architecture**—combining traditional, explainable Machine Learning for emotion classification with Large Language Models (LLMs) for high-fidelity dialogue.

---

## ✨ Features

- **🧠 Hybrid AI Pipeline (Context Injection)**: 
  Each message is evaluated to classify the user's emotion. The classification probabilities are sent as metadata to Google Gemini, customizing the response theme and CBT approach dynamically.
- **🔍 Explainability Dashboard (LIME)**: 
  Exposes the inner decision-making process of the model by displaying term-weight charts (feature importances) for each classification, solving the "black box" challenge in healthcare AI.
- **🎙️ Vocal Interaction & Custom Player**: 
  Allows students to record voice notes using their browser microphone. The backend transcribes the audio, analyzes the emotion, and responds in text. Includes a custom media player with speed controls (1x, 1.5x, 2x).
- **📝 Personal Digital Journal**: 
  A secure workspace for student reflections. Logs are kept separate from the chat interface to promote private introspection.
- **🛡️ Secure Academic Gatekeeping**: 
  Restricts registration to student emails matching Mountain Top University (MTU) domains (`@mtu.edu.ng`).
- **⏳ GMT Expiration Guard**: 
  Automatically invalidates active sessions and logs out guest accounts at 12:00 AM GMT daily to ensure strict user privacy.
- **🚨 Suicide Prevention Triage (SOS)**: 
  Hardcoded ethics filters monitor distress levels. High-risk inputs automatically pause dialogue and surface immediate local university resources (MTU Support Desk) and Nigerian national crisis helplines (MANI, SURPIN).

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: Serene Custom Glassmorphism CSS (Calming pastel palettes)
- **Icons**: Lucide React
- **Hosting**: Vercel

### Backend
- **Framework**: FastAPI (Python 3.11)
- **Servers**: Uvicorn
- **AI Models**: Google Gemini Pro (with automatic key-rotation) & Local Logistic Regression / TF-IDF Model
- **Explainability**: LIME (Local Interpretable Model-agnostic Explanations)
- **Hosting**: Render

### Database
- **Prod**: Supabase (PostgreSQL Transaction Pooler)
- **Dev**: SQLite (Local fallback)

---

## 📂 Project Structure

```
├── Backend/
│   ├── database.py              # Dual database layer (SQLite / PostgreSQL)
│   ├── main.py                  # FastAPI route handlers & background tasks
│   ├── requirements.txt         # Python server dependencies
│   ├── test_api.py              # API endpoint unit tests & key rotation mocks
│   ├── data/
│   │   ├── emotion_dataset.csv  # Sentiment classification training examples
│   │   └── uploads/             # Ephemeral local storage for audio clips
│   └── llm/
│       └── chat_engine.py       # CBT system instructions and Gemini setup
│
├── Frontend/
│   ├── src/
│   │   ├── main.jsx             # React entry point
│   │   ├── App.jsx              # Unified client logic & tabs
│   │   ├── index.css            # Calm theme design tokens & gradients
│   │   └── App.css              # Frontend grid and button spacing
│   ├── public/                  # Brand assets & logos
│   └── vite.config.js           # Vite bundle settings
│
└── deployment_guide.md          # Multi-host deployment procedures
```

---

## 🚀 Local Installation & Run Guide

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd Backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file inside `Backend/` and configure:
   ```env
   GEMINI_API_KEY="your_primary_api_key"
   # Optional: COMMA separated keys for key rotation
   GEMINI_API_KEYS="key_1,key_2,key_3"
   # Optional: Supabase PostgreSQL URL
   DATABASE_URL="your_supabase_postgres_uri"
   ```
5. Start the development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../Frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside `Frontend/` and set:
   ```env
   VITE_API_URL="http://localhost:8000"
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```

---

## 📊 Deployment

The project is structured to deploy smoothly to separate cloud platforms:
- **Supabase**: Hosts the PostgreSQL database.
- **Render**: Hosts the FastAPI server (configure `DATABASE_URL` and `GEMINI_API_KEYS` in Environment settings).
- **Vercel**: Hosts the React SPA (configure `VITE_API_URL` pointing to the Render endpoint).

*Refer to the complete [deployment_guide.md](deployment_guide.md) for database tables mapping and UptimeRobot heartbeat pings to avoid Render cold starts.*
