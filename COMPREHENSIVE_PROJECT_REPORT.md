# Comprehensive Project Report: MindEase AI
**Project Title**: AI-Powered Mental Health Triage & Support System for University Students  
**Status**: Final Implementation  
**Academic Focus**: Natural Language Processing (NLP), Machine Learning (ML), and Human-AI Interaction.

---

## 1. Executive Summary
**MindEase AI** is a textual conversational agent designed to address the mental health treatment gap among college students. By providing 24/7, anonymous support using state-of-the-art AI, the system serves as a triage tool that identifies emotional distress and delivers evidence-based interventions grounded in **Cognitive Behavioral Therapy (CBT)** and **Mindfulness**. 

The technical novelty of this project lies in its **Hybrid Architecture**, which combines traditional, explainable Machine Learning for emotion classification with large language models (LLMs) for high-fidelity dialogue.

---

## 2. System Architecture
The system is built on a modular "Hybrid AI" pipeline:

1.  **UI Layer (Streamlit)**: A web-based dashboard that facilitates student interaction and displays real-time academic metrics.
2.  **Perception Layer (Local ML Model)**: A specialized NLP classifier that analyzes user sentiment and identifies specific emotional states (Anxiety, Depression, Stress).
3.  **Explainability Agent (LIME)**: An interpretability module that breaks down the model's decision-making process for clinical and academic verification.
4.  **Dialogue Layer (Google Gemini)**: A generative AI engine instructed via clinical system prompts to act as a supportive therapist.
5.  **Integration Logic**: A "Context Injection" bridge that passes the local model's predictions as metadata to the LLM to guide the response tone.

---

## 3. Machine Learning Implementation

### 3.1 Data Engineering & Preprocessing
The model was trained on a curated dataset of student-centric psychiatric discourse. The labels include:
- **Anxiety**: Characterized by worry about exams, presentations, or future uncertainty.
- **Depression**: Characterized by low energy, hopelessness, and loss of interest.
- **Stress**: Characterized by academic pressure, deadlines, and burnout.
- **Neutral**: Functional university-related inquiries.

### 3.2 Model Architecture (TF-IDF + Logistic Regression)
The system employs a **Pipeline Architecture** designed for high precision and low latency:

- **Feature Extraction (TF-IDF Vectorization)**:
    - **TF (Term Frequency)**: Measures how frequently a term occurs in a document.
    - **IDF (Inverse Document Frequency)**: Diminishes the weight of words that occur very frequently across all documents (e.g., "the", "a") and increases the weight of words that are rare and meaningful.
    - We utilized `stop_words='english'` to filter out non-informative noise.

- **Classification (Logistic Regression)**:
    - We chose a Multinomial Logistic Regression classifier because it naturally produces a **probability distribution** across all emotion classes.
    - This is statistically significant because it allows the system to gauge "Confidence" in its emotional assessment.

### 3.3 Training Process
The training script (`ml/train_model.py`) executes the following steps:
1.  **Data Loading**: Imports the CSV dataset into a Pandas DataFrame.
2.  **Pipeline Construction**: Chains the TF-IDF vectorizer and the Logistic Regression classifier to ensure input text is transformed before every prediction.
3.  **Fitting**: The model learns the statistical association between specific academic tokens (e.g., "failure", "deadline", "exams") and their respective emotional labels.
4.  **Persistence**: The final optimized pipeline is serialized into an `emotion_model.pkl` file using the **Pickle** library for real-time inference in the live app.

### 3.4 Model Explainability (LIME Integration)
To address the "Black Box" problem in AI, we integrated **LIME (Local Interpretable Model-agnostic Explanations)**.
- **Mechanism**: LIME perturbs the user's input (removes words or swaps them) and observes how the model's prediction changes. 
- **Output**: It generates a visual "importance chart" showing which specific words (features) pushed the model toward a specific label (e.g., the word "exam" pushing the model toward 'Anxiety').
- **Significance**: This allows a therapist or researcher to verify that the model is making decisions based on legitimate clinical markers rather than noise.

---

## 4. Conversational Agent (LLM)

### 4.1 Dialogue Management
While traditional ML handles the classification, **Google Gemini** handles the conversation. This provides human-level empathy and fluid sentence structure.

### 4.2 System Prompt Design
The LLM is constrained by a "Clinical System Instruction" that enforces:
- **CBT Principles**: Identifying cognitive distortions like catastrophizing.
- **Mindfulness Exercises**: Offering grounding techniques (5-4-3-2-1 rule).
- **Tone Consistency**: Maintaining a non-judgmental, supportive, and professional demeanor.

### 4.3 Context Injection Workflow
This is the "brain" of the integration:
1.  User types: "I'm so worried about my grades."
2.  **ML Model** predicts `Anxiety` with 85% confidence.
3.  **System** sends to Gemini: `[SYSTEM: User is in an Anxious state] I'm so worried about my grades.`
4.  **Gemini** receives the hidden label and chooses an anxiety-specific CBT strategy to respond.

---

## 5. User Interface (UX) & Safety

### 5.1 Design Aesthetics
The frontend uses **Streamlit** with custom CSS to provide a calming, modern, and premium feel. The layout is split between a **Conversation View** (for the user) and a **Technical Dashboard** (for the academic demonstration).

### 5.2 Safety Triage (Suicide Prevention)
The system includes hardcoded ethics safety:
- If the model or LLM detects high-risk keywords related to self-harm, it is instructed to halt general conversation and provide immediate **National Suicide Prevention** contact details and local resources.

---

## 6. Technical Stack
- **Languages**: Python 3.x
- **Frontend**: Streamlit
- **Data Science**: Scikit-learn, Pandas, NumPy
- **Interpretability**: LIME, Matplotlib
- **GenAI**: Google Generative AI (Gemini API)

---
**Report compiled by Antigravity AI.**  
*April 11, 2026*
