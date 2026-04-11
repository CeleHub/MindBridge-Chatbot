import streamlit as st
import streamlit.components.v1 as components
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

# Initialize session state for chat and metrics
if "messages" not in st.session_state:
    st.session_state.messages = []
if "last_metrics" not in st.session_state:
    st.session_state.last_metrics = None

# Check for Admin Mode via Query Parameters (?admin=true)
is_admin = st.query_params.get("admin") == "true"

# --- SIDEBAR ---
with st.sidebar:
    st.image("logo.png", width=150)
    st.title("MindEase AI")
    st.markdown("---")
    st.markdown("### About the Project")
    st.caption("A textual conversational agent for university students using NLP, ML, and CBT principles.")
    
    if is_admin:
        st.success("👨‍💻 Admin Mode Active")
    
    st.markdown("---")
    st.markdown("### Quick Tips")
    st.write("• Be open about your feelings")
    st.write("• Ask for a mindfulness exercise")
    st.write("• Everything is anonymous")
    
    if st.button("Clear Conversation"):
        st.session_state.messages = []
        st.session_state.last_metrics = None
        st.rerun()

# --- MAIN UI HEADER (Fixed at top) ---
st.title("🌿 Welcome to MindEase")
st.markdown("Your 24/7 AI companion for mental well-being and university life support.")
st.markdown("---")

# Layout Configuration
if is_admin:
    chat_col, dash_col = st.columns([1.5, 1], gap="large")
else:
    chat_col = st.container()

# 1. ADMIN DASHBOARD (Right Column)
if is_admin:
    with dash_col:
        st.subheader("🔍 Explainability Dashboard")
        st.markdown("Internal metrics from the local NLP model.")
        dash_placeholder = st.empty()
        
        # Display persistent metrics if available
        if st.session_state.last_metrics:
            metrics = st.session_state.last_metrics
            with dash_placeholder.container():
                st.markdown(f"**Predicted State:** `{metrics['emotion']}`")
                st.write("Confidence Scores:")
                st.bar_chart(metrics['probs'])
                st.write("Feature Importance (LIME):")
                st.pyplot(metrics['fig'])
        else:
            dash_placeholder.info("Send a message to see analysis.")

# 2. CHAT HISTORY (Middle, Scrollable)
with chat_col:
    # Use a scrollable container for history to keep header and input fixed
    with st.container(height=500, border=False):
        for message in st.session_state.messages:
            with st.chat_message(message["role"]):
                st.markdown(message["content"])

# 3. CHAT INPUT (Pinned at the bottom of the viewport)
if prompt := st.chat_input("How are you feeling today?"):
    # Clear last metrics if needed (optional)
    st.session_state.messages.append({"role": "user", "content": prompt})
    
    # 1. Prediction & Explainability (Internal)
    with st.spinner("Analyzing emotional context..."):
        predicted_emotion, probabilities = predictor.predict(prompt)
        lime_fig = predictor.explain(prompt)
    
        # Persist metrics in session state
        st.session_state.last_metrics = {
            "emotion": predicted_emotion,
            "probs": probabilities,
            "fig": lime_fig
        }
    
    # 2. Get LLM Response
    with st.spinner("MindEase is thinking..."):
        response = chat_engine.get_response(prompt, predicted_emotion)
        st.session_state.messages.append({"role": "assistant", "content": response})
    
    # Cleanup Matplotlib figure to prevent memory growth
    plt.close(lime_fig)
    
    # Force rerun to update all UI components simultaneously
    st.rerun()

# --- AUTO-FOCUS HACK ---
# This small JS snippet finds the chat input and focuses it automatically on load
components.html(
    """
    <script>
        window.onload = function() {
            setTimeout(function() {
                const inputs = window.parent.document.querySelectorAll('textarea[data-testid="stChatInputTextArea"]');
                if (inputs.length > 0) {
                    inputs[0].focus();
                }
            }, 500); // Small delay to ensure Streamlit has finished rendering
        }
    </script>
    """,
    height=0,
)
