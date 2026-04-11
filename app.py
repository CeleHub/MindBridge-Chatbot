import streamlit as st
import os
import matplotlib.pyplot as plt
from ml.predictor import EmotionPredictor
from llm.chat_engine import CBTChatEngine

# Set Page Config
st.set_page_config(
    page_title="MindEase AI | Final Year Project", 
    page_icon="🌿", 
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom Styling
st.markdown("""
<style>
    .main {
        background-color: #f8f9fa;
    }
    .stChatMessage {
        border-radius: 15px;
        padding: 10px;
        margin-bottom: 10px;
    }
    .stMetric {
        background: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.05);
    }
    .css-1r6slb0 { /* Column padding */
        padding: 2rem;
    }
    h1 {
        color: #2c3e50;
        font-weight: 700;
    }
</style>
""", unsafe_allow_html=True)

# Initialize models in session state
@st.cache_resource
def load_models():
    predictor = EmotionPredictor()
    chat_engine = CBTChatEngine()
    return predictor, chat_engine

try:
    predictor, chat_engine = load_models()
except Exception as e:
    st.error(f"Error loading models: {e}. Please ensure you have run `python ml/train_model.py` first.")
    st.stop()

# --- SIDEBAR ---
with st.sidebar:
    st.image("logo.png", width=150)
    st.title("MindEase AI")
    st.markdown("---")
    st.markdown("### About the Project")
    st.caption("A textual conversational agent for university students using NLP, ML, and CBT principles.")
    st.markdown("---")
    st.markdown("### Quick Tips")
    st.write("• Be open about your feelings")
    st.write("• Ask for a mindfulness exercise")
    st.write("• Everything is anonymous")
    
    if st.button("Clear Conversation"):
        st.session_state.messages = []
        st.rerun()

# --- MAIN UI ---
st.title("🌿 Welcome to MindEase")
st.markdown("Your 24/7 AI companion for mental well-being and university life support.")
st.markdown("---")

if "messages" not in st.session_state:
    st.session_state.messages = []

# Column layout
chat_col, dash_col = st.columns([1.5, 1], gap="large")

with dash_col:
    st.subheader("🔍 Explainability Dashboard")
    st.markdown("Internal metrics from the local NLP model.")
    dash_placeholder = st.empty()
    
    # Static info if no message yet
    if not st.session_state.messages:
        dash_placeholder.info("Send a message to see the model's emotional analysis and word importance (LIME).")

with chat_col:
    # Display chat history
    for message in st.session_state.messages:
        with st.chat_message(message["role"]):
            st.markdown(message["content"])

    # Chat Input
    if prompt := st.chat_input("How are you feeling today?"):
        st.chat_message("user").markdown(prompt)
        st.session_state.messages.append({"role": "user", "content": prompt})

        # 1. Prediction & Explainability
        with st.spinner("Analyzing emotional context..."):
            predicted_emotion, probabilities = predictor.predict(prompt)
            lime_fig = predictor.explain(prompt)
            
            # Update Dashboard in the right column
            with dash_placeholder.container():
                st.markdown(f"**Predicted State:** `{predicted_emotion}`")
                
                # Confidence Bars
                st.write("Confidence Scores:")
                st.bar_chart(probabilities)
                
                st.write("Feature Importance (LIME):")
                st.pyplot(lime_fig)
                plt.close(lime_fig) # Free memory

        # 2. Get LLM Response
        with st.spinner("MindEase is thinking..."):
            response = chat_engine.get_response(prompt, predicted_emotion)
        
        with st.chat_message("assistant"):
            st.markdown(response)
        
        st.session_state.messages.append({"role": "assistant", "content": response})
