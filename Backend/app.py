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
has_history = len(st.session_state.messages) > 0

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
    st.markdown("### AI System Status")
    # Determine current engine based on last message or general status
    current_engine = "Gemini (Primary)"
    if st.session_state.messages:
        last_msg = st.session_state.messages[-1]
        if last_msg["role"] == "assistant":
            current_engine = last_msg.get("engine", "Gemini (Primary)")
    
    st.info(f"**Active Engine:** {current_engine}")
    
    if st.button("Clear Conversation"):
        st.session_state.messages = []
        st.session_state.last_metrics = None
        st.rerun()

# --- HELPER: Process Input ---
def handle_input(prompt):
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
        response, engine = chat_engine.get_response(prompt, predicted_emotion)
        st.session_state.messages.append({
            "role": "assistant", 
            "content": response,
            "engine": engine
        })
    
    # Cleanup
    plt.close(lime_fig)
    st.rerun()

# --- UI LOGIC: HERO vs. CHAT ---

if not has_history:
    # 🌟 HERO START STATE (Centered)
    # Horizontal centering
    _, center_col, _ = st.columns([1, 4, 1])
    
    with center_col:
        # Vertical spacing
        for _ in range(5):
            st.write("")
            
        st.markdown("<h1 style='text-align: center; font-size: 3rem;'>🌿 MindEase AI</h1>", unsafe_allow_html=True)
        st.markdown("<h3 style='text-align: center; color: #7f8c8d;'>What's on your mind today?</h3>", unsafe_allow_html=True)
        st.write("")
        
        # Centered input bar
        if prompt := st.chat_input("How are you feeling today?", key="hero_input"):
            handle_input(prompt)
            
        st.markdown("<p style='text-align: center; color: #bdc3c7; font-size: 0.8rem; margin-top: 2rem;'>Your 24/7 companion for mental well-being and university life support.</p>", unsafe_allow_html=True)

else:
    # 💬 CHAT ACTIVE STATE (Standard Layout)
    st.markdown("### 🌿 MindEase AI")
    st.markdown("---")
    
    # Layout with optional Admin Dashboard
    if is_admin:
        chat_col, dash_col = st.columns([1.5, 1], gap="large")
    else:
        chat_col = st.container()

    # 1. ADMIN DASHBOARD (Right Column)
    if is_admin:
        with dash_col:
            st.subheader("🔍 Explainability Dashboard")
            dash_placeholder = st.empty()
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
        with st.container(height=500, border=False):
            for message in st.session_state.messages:
                with st.chat_message(message["role"]):
                    st.markdown(message["content"])
                    if "engine" in message:
                        st.caption(f"Delivered via: {message['engine']}")

    # 3. CHAT INPUT (Pinned at the bottom)
    if prompt := st.chat_input("How are you feeling today?", key="chat_input"):
        handle_input(prompt)

# --- AUTO-FOCUS HACK ---
components.html(
    f"""
    <script>
        window.onload = function() {{
            setTimeout(function() {{
                const inputId = "{'hero_input' if not has_history else 'chat_input'}";
                const inputs = window.parent.document.querySelectorAll('textarea[data-testid="stChatInputTextArea"]');
                if (inputs.length > 0) {{
                    inputs[inputs.length - 1].focus();
                }}
            }}, 500);
        }}
    </script>
    """,
    height=0,
)
