import React, { useState, useRef, useEffect } from 'react';
import { 
  Brain, 
  Heart, 
  Sparkles, 
  ShieldAlert, 
  Send, 
  RefreshCw, 
  Sliders, 
  User, 
  Bot, 
  ExternalLink, 
  AlertTriangle,
  ChevronRight,
  MessageSquare
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(true);
  const [lastMetrics, setLastMetrics] = useState(null);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Focus input on load
  useEffect(() => {
    chatInputRef.current?.focus();
  }, []);

  // Detect crisis keywords on frontend for immediate support modal
  const checkCrisisKeywords = (text) => {
    const pattern = /(suicide|die|kill myself|harm myself|end it all)/i;
    return pattern.test(text);
  };

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    if (!textToSend) setInput('');
    setError(null);

    // Check crisis keywords
    if (checkCrisisKeywords(query)) {
      setShowCrisisModal(true);
    }

    // Append user message
    const userMessage = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: query }),
      });

      if (!response.ok) {
        throw new Error('Failed to connect to MindBridge server');
      }

      const data = await response.json();

      // Set assistant message
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.response,
        engine: data.engine,
        emotion: data.emotion
      }]);

      // Save metrics for dashboard
      setLastMetrics({
        emotion: data.emotion,
        probs: data.probabilities,
        explanation: data.explanation
      });

    } catch (err) {
      console.error(err);
      setError('Connection to backend lost. Please make sure the Python server is running.');
      
      // Local fallback for frontend error state (Manual rule-based replication)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting to my backend brain, but I'm still here. How can I help you support yourself today?",
        engine: 'Offline Client Fallback'
      }]);
    } finally {
      setIsLoading(false);
      setTimeout(() => chatInputRef.current?.focus(), 100);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setLastMetrics(null);
    setError(null);
  };

  const samplePrompts = [
    { text: "I have so many assignments due tomorrow and I haven't started.", label: "Anxiety" },
    { text: "Nothing makes me happy anymore, not even my hobbies.", label: "Depression" },
    { text: "Juggling a part-time job and university is just too much pressure.", label: "Stress" }
  ];

  return (
    <div className="app-container">
      
      {/* 1. LEFT PANEL: Sidebar */}
      <aside className="sidebar">
        <div>
          {/* Logo & Branding */}
          <div className="logo-container">
            <div className="logo-icon-wrapper">
              <Brain className="w-6 h-6 text-[#10b981]" style={{ width: '24px', height: '24px' }} />
            </div>
            <div>
              <h1 className="logo-title">MindBridge</h1>
              <p className="logo-subtitle">CBT Triage Companion</p>
            </div>
          </div>

          {/* Quick Info panel */}
          <div className="sidebar-info">
            <h3 className="sidebar-info-title">
              <Sparkles className="w-4 h-4" style={{ width: '16px', height: '16px' }} /> Academic Focus
            </h3>
            <p className="sidebar-info-desc">
              MindBridge integrates TF-IDF local machine learning classifiers with Google Gemini dialog models to perform real-time student emotion triage.
            </p>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              onClick={() => setIsAdminMode(!isAdminMode)}
              className={`control-btn ${isAdminMode ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sliders className="w-4 h-4" style={{ width: '16px', height: '16px' }} /> Admin Dashboard
              </span>
              <span className={`badge ${isAdminMode ? 'badge-active' : 'badge-inactive'}`}>
                {isAdminMode ? 'ON' : 'OFF'}
              </span>
            </button>

            <button 
              onClick={clearChat}
              className="control-btn"
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RefreshCw className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} /> Clear Conversation
              </span>
            </button>
          </div>
        </div>

        {/* Footer Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Crisis Trigger button */}
          <button 
            onClick={() => setShowCrisisModal(true)}
            className="crisis-btn"
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert className="w-4 h-4" style={{ width: '16px', height: '16px' }} /> Need Urgent Help?
            </span>
            <ChevronRight className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
          </button>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>
            <p className="sidebar-footer-text">
              Designed as a university final year study tool. This AI companion is for triage assistance and not a replacement for clinical therapy.
            </p>
          </div>
        </div>
      </aside>

      {/* 2. MIDDLE PANEL: Main Chat Area */}
      <main className="main-content">
        
        {/* Header bar */}
        <header className="main-header">
          <div className="header-status">
            <div className="pulse-indicator"></div>
            <h2 className="header-status-title">MindBridge Interactive Session</h2>
          </div>
          {error && (
            <div className="header-error-badge">
              <AlertTriangle className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} />
              <span>{error}</span>
            </div>
          )}
        </header>

        {/* Chat Content */}
        <div className="chat-area">
          {messages.length === 0 ? (
            /* HERO START STATE */
            <div className="welcome-container">
              <div className="welcome-icon-wrapper">
                <Brain className="w-8 h-8 text-[#10b981]" style={{ width: '32px', height: '32px' }} />
              </div>
              <h2 className="welcome-title">How is your mind today?</h2>
              <p className="welcome-desc">
                Welcome to MindBridge. Share what's causing you stress, anxiety, or worry, and I'll walk you through evidence-based cognitive strategies.
              </p>

              {/* Suggestions Grid */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <p className="suggestions-title">Common academic worries:</p>
                {samplePrompts.map((p, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSend(p.text)}
                    className="suggestion-card"
                  >
                    <div>
                      <p className="suggestion-text">{p.text}</p>
                      <span className="suggestion-tag">{p.label} template</span>
                    </div>
                    <ChevronRight className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* CONVERSATION ACTIVE STATE */
            <div className="chat-list">
              {messages.map((m, index) => {
                const isUser = m.role === 'user';
                return (
                  <div 
                    key={index}
                    className={`message-row ${isUser ? 'user' : 'assistant'} animate-slide-in`}
                  >
                    {/* Avatar */}
                    {!isUser && (
                      <div className="message-avatar assistant">
                        <Bot className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                      </div>
                    )}

                    {/* Bubble */}
                    <div className="message-bubble-wrapper">
                      <div className={`message-bubble ${isUser ? 'user' : 'assistant'}`}>
                        {m.content}
                      </div>

                      {/* Engine Tag */}
                      {!isUser && m.engine && (
                        <div className="message-meta">
                          <MessageSquare className="w-3 h-3" style={{ width: '12px', height: '12px' }} />
                          <span>Served via: <strong>{m.engine}</strong></span>
                          {m.emotion && (
                            <>
                              <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)', display: 'inline-block' }}></span>
                              <span>State: <strong style={{ color: 'var(--primary)' }}>{m.emotion}</strong></span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="message-avatar user">
                        <User className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing dots */}
              {isLoading && (
                <div className="message-row assistant">
                  <div className="message-avatar assistant">
                    <Bot className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                  </div>
                  <div className="message-bubble assistant" style={{ padding: '8px 12px' }}>
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input area */}
        <footer className="chat-footer">
          <div className="input-container">
            <textarea
              ref={chatInputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="How are you feeling today?"
              disabled={isLoading}
              className="chat-textarea"
              style={{ maxHeight: '120px' }}
            />
            <button
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              className="send-btn"
            >
              <Send className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
        </footer>
      </main>

      {/* 3. RIGHT PANEL: Explainability Dashboard */}
      {isAdminMode && (
        <aside className="dashboard-sidebar">
          <div className="dashboard-header">
            <Sliders className="w-5 h-5 text-[#10b981]" style={{ width: '20px', height: '20px' }} />
            <h2 className="dashboard-title">Explainability Dashboard</h2>
          </div>

          {lastMetrics ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Emotion classification metric */}
              <div className="metric-card">
                <p className="metric-label">Inferred Emotional State</p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                  <h3 className="metric-value">
                    {lastMetrics.emotion}
                  </h3>
                  <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '600' }}>
                    (Active Tone)
                  </span>
                </div>
              </div>

              {/* Confidence bars */}
              <div className="metric-card">
                <h4 className="metric-label" style={{ marginBottom: '16px' }}>ML Class Probabilities</h4>
                <div className="chart-container">
                  {Object.entries(lastMetrics.probs).map(([emotion, prob]) => {
                    const pct = Math.round(prob * 100);
                    let colorVar = 'var(--color-neutral)';
                    if (emotion === 'Anxiety') colorVar = 'var(--color-anxiety)';
                    else if (emotion === 'Depression') colorVar = 'var(--color-depression)';
                    else if (emotion === 'Stress') colorVar = 'var(--color-stress)';

                    return (
                      <div key={emotion} className="chart-row">
                        <div className="chart-row-header">
                          <span style={{ color: 'var(--text-secondary)' }}>{emotion}</span>
                          <span style={{ color: colorVar }}>{pct}%</span>
                        </div>
                        <div className="progress-track">
                          <div 
                            className="progress-fill" 
                            style={{ 
                              width: `${pct}%`, 
                              backgroundColor: colorVar,
                              boxShadow: `0 0 10px ${colorVar}40`
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Feature importance (LIME weights) */}
              <div className="metric-card">
                <h4 className="metric-label" style={{ marginBottom: '4px' }}>Feature Weights (LIME)</h4>
                <p style={{ fontSize: '10px', color: 'var(--text-dim)', marginBottom: '16px', lineHeight: '1.5' }}>
                  Words that pushed the Logistic Regression model toward the <strong>{lastMetrics.emotion}</strong> prediction.
                </p>

                {lastMetrics.explanation && lastMetrics.explanation.length > 0 ? (
                  <div className="explain-list">
                    {lastMetrics.explanation.map((item, i) => {
                      const isPositive = item.weight > 0;
                      const maxWeight = Math.max(...lastMetrics.explanation.map(x => Math.abs(x.weight)), 0.1);
                      const normPct = Math.min(Math.round((Math.abs(item.weight) / maxWeight) * 100), 100);
                      
                      return (
                        <div key={i} className="explain-row">
                          {/* Word Label */}
                          <div className="explain-word" title={item.word}>
                            {item.word}
                          </div>
                          
                          {/* Custom visual weight graph bars (Centered 0) */}
                          <div className="explain-bar-track">
                            <div className="explain-center-line"></div>
                            
                            {isPositive ? (
                              <div 
                                className="explain-bar-fill" 
                                style={{ 
                                  left: '50%', 
                                  width: `${normPct / 2}%`,
                                  backgroundColor: 'var(--primary)' 
                                }}
                              />
                            ) : (
                              <div 
                                className="explain-bar-fill" 
                                style={{ 
                                  right: '50%', 
                                  width: `${normPct / 2}%`,
                                  backgroundColor: '#ef4444'
                                }}
                              />
                            )}
                          </div>
                          
                          {/* Weight Numeric */}
                          <div className="explain-weight" style={{ color: isPositive ? 'var(--primary)' : '#ef4444' }}>
                            {isPositive ? '+' : ''}{item.weight.toFixed(3)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '24px 0', fontSize: '12px', color: 'var(--text-dim)' }}>
                    No feature weights calculated for this input.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="dashboard-empty">
              <Sliders className="dashboard-empty-icon" style={{ width: '32px', height: '32px' }} />
              <h3 className="dashboard-empty-title">Awaiting Data</h3>
              <p className="dashboard-empty-desc">
                Send a chat message to activate real-time classification diagnostics.
              </p>
            </div>
          )}
        </aside>
      )}

      {/* 4. MODAL: Crisis Intervention Info */}
      {showCrisisModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-icon-wrapper">
                <ShieldAlert className="w-7 h-7" style={{ width: '28px', height: '28px' }} />
              </div>
              <div>
                <h3 className="modal-title">You deserve support right now.</h3>
                <p className="modal-subtitle">Immediate, anonymous help is available 24 hours a day.</p>
              </div>
            </div>

            <div className="modal-body">
              <p>
                We've noticed you might be going through an exceptionally heavy or painful time. Because MindBridge is an AI assistant, it cannot replace human professional crisis counseling.
              </p>
              <p>
                Please connect with trained, compassionate people who are waiting to support you:
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
                <div className="modal-action-card">
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>National Crisis Lifeline</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Call or text for immediate care</p>
                  </div>
                  <a href="tel:988" className="modal-action-btn primary">
                    Dial 988 <ExternalLink className="w-3 h-3" style={{ width: '12px', height: '12px' }} />
                  </a>
                </div>

                <div className="modal-action-card">
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Crisis Text Line</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Text HOME to 741741</p>
                  </div>
                  <a href="sms:741741?&body=HOME" className="modal-action-btn secondary">
                    Text HOME <ExternalLink className="w-3 h-3" style={{ width: '12px', height: '12px' }} />
                  </a>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                onClick={() => setShowCrisisModal(false)}
                className="modal-close-btn"
              >
                Close & Continue Chat
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
