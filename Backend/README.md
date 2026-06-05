# 🌿 MTU MindBridge - Mountain Top University Student Mental Health Chatbot

[![Python](https://img.shields.io/badge/Python-3.9%2B-blue.svg)](https://www.python.org/)
[![Streamlit](https://img.shields.io/badge/UI-Streamlit-FF4B4B.svg)](https://streamlit.io/)
[![Machine Learning](https://img.shields.io/badge/ML-Scikit--learn-F7931E.svg)](https://scikit-learn.org/)
[![Explainability](https://img.shields.io/badge/Explainability-LIME-green.svg)](https://github.com/marcotcr/lime)
[![LLM](https://img.shields.io/badge/Dialogue-Gemini%20API-4285F4.svg)](https://ai.google.dev/)

**MTU MindBridge** is a textual conversational agent designed as a 24/7 mental health triage tool strictly for students of Mountain Top University (MTU) in Nigeria. It addresses the global burden of mental health disorders by providing accessible, anonymous, and evidence-based support grounded in **Cognitive Behavioral Therapy (CBT)** and **Mindfulness**.

---

## ✨ Key Features

- **🧠 Hybrid AI Engine**: Combines local Machine Learning (for explainable emotion detection) with state-of-the-art LLMs (for human-like dialogue).
- **🔍 Model Explainability (LIME)**: Not just a "black box"—the system visually breaks down which words in your message led to its emotional assessment.
- **🛡️ Clinical Triage**: Automatically identifies signs of severe distress or self-harm and provides immediate emergency resources.
- **🧘 Evidence-Based Support**: Strict system prompts ensure all advice follows CBT principles and mindfulness-based stress reduction techniques.
- **📱 Responsive Web UI**: A modern, calming interface built with Streamlit, optimized for both desktop and mobile use.

---

## 🛠️ Architecture

The system operates on a unique **Context Injection** workflow:

1.  **Emotion Prediction**: A local scikit-learn model classifies the user's emotion (Anxiety, Depression, Stress, or Neutral).
2.  **LIME Analysis**: The system calculates "Feature Importance" to explain the classification visually.
3.  **LLM Dialogue**: The emotional label is passed as metadata to **Google Gemini**, which generates an empathetic response tailored specifically to that emotional state.

---

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- A Google Gemini API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/mindease-ai.git
   cd mindease-ai
   ```

2. **Set up the environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Configure API Keys**
   Create a `.env` file in the root directory and add your key:
   ```env
   GEMINI_API_KEY="your_api_key_here"
   ```

4. **Train the local ML model**
   ```bash
   python ml/train_model.py
   ```

5. **Run the application**
   ```bash
   streamlit run app.py
   ```

---

## 📊 Academic Focus
Developed as a Final Year Project, this study focuses on:
- **mHealth Technology Scalability**: Providing triage tools to bridge the gap in developing countries.
- **Model Interpretability**: Using LIME to ensure clinical validity in AI decision-making.
- **Hybrid AI Architectures**: Combining statistical NLP with generative AI.

---

## ⚠️ Disclaimer
MTU MindBridge Chatbot is an academic project designed for **triage and supplementary support** strictly for Mountain Top University students. It is NOT a replacement for professional clinical help. If you are in immediate danger, please contact Mountain Top University Medical Centre, student support services, or Nigerian national crisis hotlines.

---
**Maintained by Celestine & Murphy.**  
*April 2026*
