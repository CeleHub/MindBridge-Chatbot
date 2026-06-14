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
  MessageSquare,
  BookOpen,
  Wind,
  Moon,
  Smile,
  LogOut,
  Plus,
  Trash,
  Mic,
  ArrowUp,
  Check,
  Copy,
  Info,
  HelpCircle,
  Lock,
  Search,
  Radio,
  Square,
  SquarePen,
  Volume2,
  X,
  Menu
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const EMOJI_CATEGORIES = [
  {
    name: 'Smileys',
    icon: '😊',
    emojis: [
      '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', 
      '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥸', '🤩', '🥳', 
      '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', 
      '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🫣', '🤭', 
      '🤫', '🤥', '😶', '😐', '😑', '😬', '🫨', '🫠', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '😴'
    ]
  },
  {
    name: 'Gestures',
    icon: '👍',
    emojis: [
      '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🫰', '🤟', '🤘', '🤙', '👈', '👉', 
      '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏',
      '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴'
    ]
  },
  {
    name: 'Hearts',
    icon: '❤️',
    emojis: [
      '❤️', '🩷', '🧡', '💛', '💚', '💙', '🩵', '💜', '🖤', '🩶', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '❣️', 
      '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '💌', '👑', '💄', '💍', '💼', '👓', '🕶️', '🧣'
    ]
  },
  {
    name: 'Animals',
    icon: '🐱',
    emojis: [
      '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐽', '🐸', '🐵', 
      '🙊', '🙉', '🙈', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦤', '🦇', '🐺', '🐗', 
      '🐴', '🦄', '🐝', '🪱', '🐛', '🦋', '🐌', '🐞', '🐜', '🪰', '🪲', '🪳', '🦂', '🕷️', '🕸️', '🐢'
    ]
  },
  {
    name: 'Food',
    icon: '🍎',
    emojis: [
      '🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', 
      '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', 
      '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🌭', 
      '🍔', '🍟', '🍕', '🥪', '🥙', '🧆', '🌮', '🌯', '🥗', '🥘', '🍲', '🥣', '🍣', '🍱', '🥟', '🍤'
    ]
  },
  {
    name: 'Activities',
    icon: '⚽',
    emojis: [
      '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', 
      '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼', '🛷', '⛸️', '🥌', 
      '🎯', '🪅', '🎮', '🕹️', '🎰', '🎲', '🧩', '🧸', '♠️', '♥️', '♦️', '♣️', '♟️', '🃏', '🎭', '🎨'
    ]
  },
  {
    name: 'Travel',
    icon: '🚗',
    emojis: [
      '🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🛵', '🏍️', 
      '🚲', '🛴', '🛹', '🚏', '⚓', '⛵', '🛶', '🚤', '🛳️', '⛴️', '🚢', '✈️', '🛫', '🛬', '🪂', 
      '🚁', '🚟', '🚠', '🚀', '🛸', '🪐', '🌙', '☀️', '☁️', '🌧️', '⛈️', '❄️', '🔥', '💧', '🌈', '⚡'
    ]
  },
  {
    name: 'Objects',
    icon: '💡',
    emojis: [
      '💡', '🔦', '🕯️', '🪙', '💵', '🪙', '🔌', '🔋', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '📷', '🎥', '📼', 
      '🔍', '🔎', '🛡️', '⚔️', '🗝️', '🔑', '🔒', '🔓', '🔏', '📦', '📯', '✉️', '📥', '📤', '📊', '📅', 
      '🗑️', '🔨', '🪓', '🔧', '🪛', '⚙️', '🧱', '⛓️', '🩸', '💊', '🩹', '🩻', '🔭', '🔬', '💈', '🔭'
    ]
  }
];

const FAQ_ITEMS = [
  {
    question: "Who can use MTU MindBridge?",
    answer: "MindBridge is designed specifically for students of Mountain Top University (MTU) to help manage stress, anxiety, or heavy academic workloads."
  },
  {
    question: "Is my data private and confidential?",
    answer: "Yes, confidentiality is our top priority. For guest users, conversations are stored only in your local browser storage. For registered users, data is securely saved. Your private journals and chat logs are never shared with university administration or third parties."
  },
  {
    question: "Can MindBridge replace a professional therapist?",
    answer: "No, MindBridge is an AI-based supplementary triage companion utilizing Cognitive Behavioral Therapy (CBT) principles. It is not a replacement for clinical therapy, medical diagnosis, or professional counselor interactions. If you require professional counseling, please contact the campus medical centre."
  },
  {
    question: "What should I do in a mental health crisis?",
    answer: "If you are in immediate danger of self-harm or need urgent support, please click the 'Urgent Help (SOS)' button at the bottom of the sidebar to access direct hotlines for the MTU Medical Centre and national Nigerian crisis lines like MANI and SURPIN."
  },
  {
    question: "How do recent chat titles get generated?",
    answer: "MindBridge uses the advanced Gemini AI model to automatically generate a concise, meaningful 2-to-4 word title based on the context of your initial message, matching the style of modern chat systems."
  },
  {
    question: "How does the emotion analysis work?",
    answer: "Each message you send is evaluated to infer emotional categories (e.g., anxiety, sadness, stress, or positive states). These metrics help map patterns in your triage companion and customize response themes."
  }
];

function InteractiveBackground() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const parent = canvas.parentElement;
    parent.addEventListener('mousemove', handleMouseMove);

    const handleMouseLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };
    parent.addEventListener('mouseleave', handleMouseLeave);

    const colors = [
      { r: 45, g: 85, b: 110 },   // Blue-teal
      { r: 21, g: 128, b: 61 },   // Calming green
      { r: 109, g: 40, b: 217 },  // Gentle violet
      { r: 217, g: 119, b: 6 },   // Soft amber
    ];
    let currentColorIndex = 0;

    const interval = setInterval(() => {
      currentColorIndex = (currentColorIndex + 1) % colors.length;
    }, 4000);

    let activeColor = { ...colors[0] };
    const spacing = 32;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const mouse = mouseRef.current;
      const target = colors[currentColorIndex];

      // Interpolate colors smoothly
      activeColor.r += (target.r - activeColor.r) * 0.03;
      activeColor.g += (target.g - activeColor.g) * 0.03;
      activeColor.b += (target.b - activeColor.b) * 0.03;

      const rows = Math.ceil(canvas.height / spacing);
      const cols = Math.ceil(canvas.width / spacing);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * spacing + spacing / 2;
          const y = r * spacing + spacing / 2;

          const dx = mouse.x - x;
          const dy = mouse.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          let radius = 1.6;
          let offsetX = 0;
          let offsetY = 0;
          let opacity = 0.26;

          const maxDist = 160;
          if (dist < maxDist) {
            const force = (maxDist - dist) / maxDist;

            // Slight repel effect
            const angle = Math.atan2(dy, dx);
            const repel = 12;
            offsetX = -Math.cos(angle) * force * repel;
            offsetY = -Math.sin(angle) * force * repel;

            radius = 1.6 + force * 3.0;
            opacity = 0.26 + force * 0.44;
          }

          ctx.fillStyle = `rgba(${Math.round(activeColor.r)}, ${Math.round(activeColor.g)}, ${Math.round(activeColor.b)}, ${opacity})`;
          ctx.beginPath();
          ctx.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      parent.removeEventListener('mousemove', handleMouseMove);
      parent.removeEventListener('mouseleave', handleMouseLeave);
      clearInterval(interval);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="interactive-bg-canvas" />;
}

const generateGreetings = (name) => {
  const list = [];
  const prefixes = [
    "How are you feeling today",
    "How has your day been so far",
    "What's on your mind today",
    "How is your heart feeling today",
    "How are you holding up today",
    "How has your energy been today",
    "What kind of day has it been for you",
    "How has your headspace been today",
    "How are things going for you today",
    "How are you doing this day",
    "How is your mood looking today",
    "How have your thoughts been today",
    "What brings you here today",
    "How is everything going today",
    "How has your day treated you today",
    "How are you feeling in this moment",
    "How is your state of mind today",
    "How has your mental space been today",
    "How has the day unfolded for you",
    "How is your spirit feeling today",
    "How is your energy level today",
    "What are you feeling right now",
    "How is your perspective today",
    "How are you pacing yourself today",
    "How have you been coping today"
  ];
  const midpoints = [
    "",
    `, ${name}`,
    `, dear ${name}`,
    `, our friend ${name}`,
    `, ${name}, in this safe space`
  ];
  const suffixes = [
    "?",
    ". Ready to reflect?",
    ". How can I support you today?",
    ". Let's check in.",
    ". Take a deep breath and share."
  ];
  for (const p of prefixes) {
    for (const m of midpoints) {
      for (const s of suffixes) {
        list.push(`${p}${m}${s}`);
      }
    }
  }
  return list;
};

const getEmotionColor = (emotion) => {
  if (!emotion) return 'var(--color-neutral)';
  const name = emotion.toLowerCase();
  
  // Happy / Positive Group
  if (['happy', 'joy', 'excited', 'peaceful', 'optimistic', 'grateful', 'proud', 'hopeful', 'cheerful', 'content', 'satisfied', 'calm', 'ecstatic', 'serene', 'cheerful', 'contented'].some(e => name.includes(e))) {
    return 'var(--color-happy)';
  }
  // Anxiety / Fear Group
  if (['anxious', 'worry', 'scared', 'fear', 'nervous', 'panic', 'dread', 'apprehensive', 'insecure', 'vulnerable', 'uneasy', 'alarmed', 'jittery'].some(e => name.includes(e))) {
    return 'var(--color-anxiety)';
  }
  // Depression / Sadness Group
  if (['sad', 'depressed', 'lonely', 'hopeless', 'melanchol', 'grief', 'hurt', 'disappointed', 'miserable', 'empty', 'gloom', 'despair', 'sorrow', 'down'].some(e => name.includes(e))) {
    return 'var(--color-depression)';
  }
  // Anger / Frustration Group
  if (['angr', 'frustrat', 'furious', 'irritat', 'annoy', 'resent', 'bitter', 'offend', 'mad', 'rage', 'hostile', 'disgust'].some(e => name.includes(e))) {
    return 'var(--color-anger)';
  }
  // Stress / Pressure Group
  if (['stress', 'overwhelm', 'exhaust', 'tired', 'pressur', 'burnout', 'fatigue', 'heavy', 'burdened', 'tense'].some(e => name.includes(e))) {
    return 'var(--color-stress)';
  }
  
  // Default fallback
  return 'var(--color-neutral)';
};

const CustomVoicePlayer = ({ src }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    const onDurationChange = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('ended', onEnded);

    if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
      setDuration(audio.duration);
    }

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('ended', onEnded);
    };
  }, [src]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(err => console.error("Play error:", err));
      setIsPlaying(true);
    }
  };

  const changeSpeed = () => {
    if (!audioRef.current) return;
    let nextSpeed = 1;
    if (speed === 1) nextSpeed = 1.5;
    else if (speed === 1.5) nextSpeed = 2;
    else nextSpeed = 1;
    
    setSpeed(nextSpeed);
    audioRef.current.playbackRate = nextSpeed;
  };

  const handleSeek = (e) => {
    const value = parseFloat(e.target.value);
    setCurrentTime(value);
    if (audioRef.current) {
      audioRef.current.currentTime = value;
    }
  };

  const formatTime = (time) => {
    if (isNaN(time) || !isFinite(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="custom-voice-player">
      <audio ref={audioRef} src={src} preload="metadata" />
      
      <button onClick={togglePlay} className="player-play-btn" type="button">
        {isPlaying ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" />
            <rect x="14" y="4" width="4" height="16" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      <div
        className="player-seek-track"
        onClick={(e) => {
          if (!audioRef.current || !duration) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const pct = (e.clientX - rect.left) / rect.width;
          const newTime = pct * duration;
          audioRef.current.currentTime = newTime;
          setCurrentTime(newTime);
        }}
      >
        <div className="player-seek-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      <span className="player-time">{formatTime(duration > 0 ? duration - currentTime : duration)}</span>
      <button onClick={changeSpeed} className="player-speed-btn" type="button">{speed}x</button>
    </div>
  );
};

const suggestionsRow1 = [
  { label: "📝 Exam prep stress", prompt: "I am feeling extremely stressed about preparing for my upcoming exams at MTU." },
  { label: "🕒 Coursework deadlines", prompt: "I have so many assignments and coursework deadlines piling up. I feel overwhelmed." },
  { label: "🏢 Adapting to hostel life", prompt: "I am having a hard time adjusting to MTU hostel roommate dynamics and hostel life." },
  { label: "🧘 Quick breathing break", prompt: "I need a quick 5-minute mindfulness breathing exercise to calm down." },
  { label: "🧠 Study burnout", prompt: "I feel completely burnt out from studying continuously and can't focus." },
  { label: "🎓 Project defense nerves", prompt: "I am nervous and anxious about my final year project defense presentation." }
];

const suggestionsRow2 = [
  { label: "🏠 Feeling homesick", prompt: "I am feeling homesick and lonely away from my family." },
  { label: "📈 Disappointed by test grades", prompt: "I got a bad test score and feel disappointed and discouraged about my grades." },
  { label: "💤 Sleep wind-down guide", prompt: "I need help sleeping. Can you guide me through a calming wind-down exercise?" },
  { label: "🤝 Friendship & peer issues", prompt: "I'm struggling with peer relations and feeling anxious in social situations at university." },
  { label: "📅 Class & chapel balance", prompt: "I'm finding it hard to manage my time between classes, study hours, and chapel services." },
  { label: "💬 Just want to talk", prompt: "I just want to vent in a safe, non-judgmental space." }
];

const formatCaseSummary = (text) => {
  if (!text) return "";
  let cleaned = text.replace(/\*\*/g, '');
  cleaned = cleaned.split('\n').map(line => {
    let trimmed = line.trim();
    if (trimmed.startsWith('*')) {
      return '• ' + trimmed.substring(1).trim();
    }
    return line;
  }).join('\n');
  return cleaned;
};

function App() {
  // Navigation & App Tab states: "chat", "journal", "mindfulness", "settings"
  const [activeTab, setActiveTab] = useState('chat');

  // Mobile responsiveness
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Greeting state
  const [greeting, setGreeting] = useState('');

  // Auth states
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // "login" or "register"
  const [authForm, setAuthForm] = useState({ username: '', password: '', firstName: '' });
  const [authError, setAuthError] = useState('');

  // Chat states
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentConvId, setCurrentConvId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef(null);
  const [lastMetrics, setLastMetrics] = useState(null);
  const [error, setError] = useState(null);

  // Admin Explainer toggle
  const [isAdminMode, setIsAdminMode] = useState(false);

  // SOS Crisis modal
  const [showCrisisModal, setShowCrisisModal] = useState(false);

  // Help & Privacy Modal states
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [expandedFaqIndex, setExpandedFaqIndex] = useState(null);

  // Journal states
  const [journals, setJournals] = useState([]);
  const [activeJournal, setActiveJournal] = useState(null);
  const [journalTitle, setJournalTitle] = useState('');
  const [journalContent, setJournalContent] = useState('');

  // Clinical Profile Case summary memory state
  const [caseSummary, setCaseSummary] = useState('');

  const [activeStreamingText, setActiveStreamingText] = useState('');
  const [isTypingResponse, setIsTypingResponse] = useState(false);
  const [copiedMessageIndex, setCopiedMessageIndex] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState(null);
  const typewriterIntervalRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechBaseTextRef = useRef('');

  // Voice Note states & refs
  const [recordingState, setRecordingState] = useState('idle'); // 'idle' | 'recording' | 'paused' | 'review'
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [reviewAudioUrl, setReviewAudioUrl] = useState('');
  const [reviewBlob, setReviewBlob] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);

  // Read Aloud Text-to-Speech voices
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState('');

  // Emoji picker state
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeEmojiCategory, setActiveEmojiCategory] = useState(0);

  // Initialize SpeechRecognition Web API
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        const base = speechBaseTextRef.current || '';
        setInput(base + (base && transcript ? ' ' : '') + transcript);
      };

      rec.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Initialize SpeechSynthesis Voices list
  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        // Filter to only include English voices
        const englishVoices = voices.filter(v => v.lang.toLowerCase().startsWith('en'));
        setAvailableVoices(englishVoices);
        
        const savedVoice = localStorage.getItem('mindbridge_tts_voice');
        if (savedVoice) {
          setSelectedVoiceName(savedVoice);
        } else {
          const defaultVoice = englishVoices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha') || v.name.includes('Female')) || englishVoices[0];
          if (defaultVoice) {
            setSelectedVoiceName(defaultVoice.name);
          }
        }
      };
      
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Safari.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      speechBaseTextRef.current = input;
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const startRecordingVoiceNote = async () => {
    setError(null);
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (e) {}
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        
        if (mediaRecorderRef.current?.isCancelled) {
          audioChunksRef.current = [];
          setReviewBlob(null);
          setReviewAudioUrl('');
          return;
        }
        
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (audioBlob.size === 0) return;
        
        if (mediaRecorderRef.current?.sendDirectly) {
          cleanupRecordingState();
          handleSendVoiceNote(audioBlob);
          return;
        }
        
        setReviewBlob(audioBlob);
        setReviewAudioUrl(URL.createObjectURL(audioBlob));
        setRecordingState('review');
      };
      
      mediaRecorder.start();
      setRecordingState('recording');
      setRecordingDuration(0);
      
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
      
    } catch (err) {
      console.error("Error accessing microphone:", err);
      setError("Could not access microphone. Please check permission settings.");
    }
  };
  
  const pauseRecordingVoiceNote = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setRecordingState('paused');
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
  };

  const resumeRecordingVoiceNote = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setRecordingState('recording');
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    }
  };

  const stopRecordingVoiceNote = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
  };

  const sendVoiceNoteDirectly = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.sendDirectly = true;
      mediaRecorderRef.current.stop();
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
  };

  const cancelRecordingVoiceNote = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.isCancelled = true;
      mediaRecorderRef.current.stop();
    }
    cleanupRecordingState();
  };
  
  const cleanupRecordingState = () => {
    setRecordingState('idle');
    setReviewBlob(null);
    setReviewAudioUrl('');
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
  };

  const sendVoiceNoteAfterReview = async () => {
    if (!reviewBlob) return;
    const blobToSend = reviewBlob;
    cleanupRecordingState();
    await handleSendVoiceNote(blobToSend);
  };

  const handleSendVoiceNote = async (audioBlob) => {
    setIsLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('file', audioBlob, 'voicenote.webm');
    if (user) {
      formData.append('user_id', user.id);
      if (currentConvId) {
        formData.append('conversation_id', currentConvId);
      }
    }
    
    const localAudioUrl = URL.createObjectURL(audioBlob);
    
    // We convert audio to base64 for offline guest storage persistence
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    
    let base64AudioData = '';
    const base64Promise = new Promise((resolve) => {
      reader.onloadend = () => {
        base64AudioData = reader.result;
        resolve(base64AudioData);
      };
    });
    
    await base64Promise;
    
    const userMessagePlaceholder = {
      role: 'user',
      content: `[AUDIO_NOTE] ${localAudioUrl}|Voice note (transcribing...)`
    };
    
    setMessages(prev => [...prev, userMessagePlaceholder]);
    
    let guestConvId = currentConvId;
    if (!user) {
      if (!guestConvId) {
        guestConvId = Date.now();
        setCurrentConvId(guestConvId);
      }
      
      const guestAudioMessage = {
        role: 'user',
        content: `[AUDIO_NOTE] ${base64AudioData}|Voice note`
      };
      
      setConversations(prev => {
        let updatedConvs = [...prev];
        const existing = updatedConvs.find(c => c.id === guestConvId);
        if (!existing) {
          updatedConvs = [
            { id: guestConvId, title: "Voice Note Chat", messages: [guestAudioMessage] },
            ...updatedConvs
          ];
        } else {
          updatedConvs = updatedConvs.map(c => {
            if (c.id === guestConvId) {
              return { ...c, messages: [...c.messages, guestAudioMessage] };
            }
            return c;
          });
        }
        localStorage.setItem('mindbridge_guest_conversations', JSON.stringify(updatedConvs));
        return updatedConvs;
      });
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/chat/audio`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Failed to connect to server');
      }
      
      const data = await response.json();
      
      if (user && data.conversation_id && !currentConvId) {
        setCurrentConvId(data.conversation_id);
        fetchConversations();
      }
      
      const finalUserMessage = {
        role: 'user',
        content: `[AUDIO_NOTE] ${user ? data.audio_path : base64AudioData}|${data.transcript || 'Voice note'}`
      };
      
      setMessages(prev => {
        const copy = [...prev];
        for (let i = copy.length - 1; i >= 0; i--) {
          if (copy[i].content.startsWith('[AUDIO_NOTE] ')) {
            copy[i] = finalUserMessage;
            break;
          }
        }
        return copy;
      });
      
      if (!user) {
        setConversations(prev => {
          const updatedConvs = prev.map(c => {
            if (c.id === guestConvId) {
              const updatedMessages = c.messages.map(m => {
                if (m.content.startsWith('[AUDIO_NOTE] ') && m.content.endsWith('|Voice note')) {
                  return finalUserMessage;
                }
                return m;
              });
              return { ...c, messages: updatedMessages };
            }
            return c;
          });
          localStorage.setItem('mindbridge_guest_conversations', JSON.stringify(updatedConvs));
          return updatedConvs;
        });
      }
      
      const assistantMsg = {
        role: 'assistant',
        content: data.response,
        engine: data.engine,
        emotion: data.emotion
      };
      
      setIsLoading(false);
      startTypewriterAnimation(data.response, assistantMsg, data, guestConvId);
      
      setLastMetrics({
        emotion: data.emotion,
        probs: data.probabilities,
        explanation: data.explanation
      });
      
    } catch (err) {
      console.error(err);
      setError('Connection to backend lost. Please make sure the Python server is running.');
      
      const fallbackMsg = {
        role: 'assistant',
        content: "I'm having trouble connecting to my backend brain, but I'm still here. How can I support you today?",
        engine: 'Offline Client Fallback'
      };
      
      setIsLoading(false);
      startTypewriterAnimation(fallbackMsg.content, fallbackMsg, null, guestConvId);
      
      if (!user) {
        setConversations(prev => {
          const updatedConvs = prev.map(c => {
            if (c.id === guestConvId) {
              return { ...c, messages: [...c.messages, fallbackMsg] };
            }
            return c;
          });
          localStorage.setItem('mindbridge_guest_conversations', JSON.stringify(updatedConvs));
          return updatedConvs;
        });
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => chatInputRef.current?.focus(), 100);
    }
  };

  const stopTypewriter = () => {
    if (typewriterIntervalRef.current) {
      clearInterval(typewriterIntervalRef.current);
      typewriterIntervalRef.current = null;
    }
    setIsTypingResponse(false);
    setActiveStreamingText('');
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageIndex(null);
  };

  const handleCopyText = (text, index) => {
    let copyText = text;
    if (text.startsWith('[AUDIO_NOTE] ')) {
      const audioData = text.substring('[AUDIO_NOTE] '.length);
      const idx = audioData.indexOf('|');
      if (idx !== -1) {
        copyText = audioData.substring(idx + 1);
      } else {
        copyText = "Voice Note";
      }
    }
    navigator.clipboard.writeText(copyText);
    setCopiedMessageIndex(index);
    setTimeout(() => {
      setCopiedMessageIndex(null);
    }, 2000);
  };

  const handleToggleSpeak = (text, index) => {
    if ('speechSynthesis' in window) {
      if (speakingMessageIndex === index) {
        window.speechSynthesis.cancel();
        setSpeakingMessageIndex(null);
      } else {
        window.speechSynthesis.cancel();
        
        // Strip markdown characters before reading aloud
        const cleanText = text
          .replace(/\*\*/g, '')
          .replace(/\*/g, '')
          .replace(/- /g, '');

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'en-US';
        
        const voices = window.speechSynthesis.getVoices();
        const chosenVoice = voices.find(v => v.name === selectedVoiceName);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        } else {
          const defaultVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha') || v.name.includes('Female'));
          if (defaultVoice) {
            utterance.voice = defaultVoice;
          }
        }

        utterance.onend = () => {
          setSpeakingMessageIndex(null);
        };
        utterance.onerror = () => {
          setSpeakingMessageIndex(null);
        };

        setSpeakingMessageIndex(index);
        window.speechSynthesis.speak(utterance);
      }
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  };

  const startTypewriterAnimation = (fullText, assistantMsg, data = null, activeGuestId = null) => {
    stopTypewriter();
    setIsTypingResponse(true);
    let index = 0;
    
    typewriterIntervalRef.current = setInterval(() => {
      if (index < fullText.length) {
        const nextChunk = fullText.slice(index, index + 3);
        setActiveStreamingText(prev => prev + nextChunk);
        index += 3;
      } else {
        clearInterval(typewriterIntervalRef.current);
        typewriterIntervalRef.current = null;
        setIsTypingResponse(false);
        setActiveStreamingText('');
        
        setMessages(prev => [...prev, assistantMsg]);

        if (!user && activeGuestId) {
          setConversations(prev => {
            const updatedConvs = prev.map(c => {
              if (c.id === activeGuestId) {
                const shouldUpdateTitle = c.messages.filter(m => m.role === 'user').length === 1;
                const updatedTitle = shouldUpdateTitle ? ((data && data.conversation_title) || c.title) : c.title;
                return { ...c, title: updatedTitle, messages: [...c.messages, assistantMsg] };
              }
              return c;
            });
            localStorage.setItem('mindbridge_guest_conversations', JSON.stringify(updatedConvs));
            return updatedConvs;
          });
        }
      }
    }, 15);
  };

  // Cleanup typewriter, SpeechSynthesis & Voice Note recording on unmount
  useEffect(() => {
    return () => {
      if (typewriterIntervalRef.current) {
        clearInterval(typewriterIntervalRef.current);
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.isCancelled = true;
          mediaRecorderRef.current.stop();
        } catch (e) {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Helper to format assistant responses containing Markdown bold and list structures
  const parseInlineStyles = (text) => {
    if (!text) return '';
    const parts = text.split('**');
    return parts.map((part, idx) => {
      if (idx % 2 === 1) {
        return <strong key={idx} style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{part}</strong>;
      }
      return part;
    });
  };

  const formatMessageContent = (text) => {
    if (!text) return '';
    
    const lines = text.split('\n');
    let insideList = false;
    const elements = [];
    let currentListItems = [];

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      const isBullet = trimmed.startsWith('* ') || trimmed.startsWith('- ');
      
      if (isBullet) {
        if (!insideList) {
          insideList = true;
          currentListItems = [];
        }
        const cleanContent = trimmed.substring(2);
        currentListItems.push(cleanContent);
      } else {
        if (insideList) {
          const listIndex = index - 1;
          elements.push(
            <ul key={`list-${listIndex}`} className="markdown-ul">
              {currentListItems.map((item, itemIdx) => (
                <li key={itemIdx}>{parseInlineStyles(item)}</li>
              ))}
            </ul>
          );
          insideList = false;
          currentListItems = [];
        }
        
        if (trimmed !== '') {
          elements.push(
            <p key={index} className="markdown-p">
              {parseInlineStyles(line)}
            </p>
          );
        } else {
          elements.push(<div key={index} className="markdown-spacer" />);
        }
      }
    });

    if (insideList && currentListItems.length > 0) {
      elements.push(
        <ul key="list-end" className="markdown-ul">
          {currentListItems.map((item, itemIdx) => (
            <li key={itemIdx}>{parseInlineStyles(item)}</li>
          ))}
        </ul>
      );
    }

    return elements;
  };



  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);

  // Auto-focus the chat input textarea when landing or transitioning chat states
  useEffect(() => {
    if (activeTab === 'chat') {
      const timer = setTimeout(() => {
        chatInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeTab, currentConvId, messages.length]);

  // Auto scroll
  useEffect(() => {
    if (activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, activeTab, activeStreamingText]);

  // Load user from localStorage on start and handle midnight GMT boundary
  useEffect(() => {
    const cachedUser = localStorage.getItem('mindbridge_user');
    const cachedLoginDate = localStorage.getItem('mindbridge_login_date_utc');
    const todayDateUtc = new Date().toISOString().split('T')[0];

    if (cachedUser) {
      if (cachedLoginDate && cachedLoginDate !== todayDateUtc) {
        // Crossed 12am GMT boundary! Log out.
        localStorage.removeItem('mindbridge_user');
        localStorage.removeItem('mindbridge_login_date_utc');
        setUser(null);
      } else {
        try {
          const parsed = JSON.parse(cachedUser);
          setUser(parsed);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  // Periodic check for 12am GMT logout boundary
  useEffect(() => {
    if (!user) return;
    
    const interval = setInterval(() => {
      const cachedLoginDate = localStorage.getItem('mindbridge_login_date_utc');
      const todayDateUtc = new Date().toISOString().split('T')[0];
      
      if (cachedLoginDate && cachedLoginDate !== todayDateUtc) {
        handleLogout();
      }
    }, 15000); // Check every 15 seconds
    
    return () => clearInterval(interval);
  }, [user]);

  // Fetch conversations and set greeting when user state changes
  useEffect(() => {
    const name = user ? user.first_name : 'student';
    const greetingsList = generateGreetings(name);
    const randomGreeting = greetingsList[Math.floor(Math.random() * greetingsList.length)];
    setGreeting(randomGreeting);

    if (user) {
      fetchConversations();
      fetchJournals();
      fetchCaseSummary(user.id);
    } else {
      setJournals([]);
      setCaseSummary('');
      clearChat();
      const saved = localStorage.getItem('mindbridge_guest_conversations');
      if (saved) {
        setConversations(JSON.parse(saved));
      } else {
        setConversations([]);
      }
    }
  }, [user]);

  // Refresh case summary on profile modal open
  useEffect(() => {
    if (showAuthModal && user) {
      fetchCaseSummary(user.id);
    }
  }, [showAuthModal, user]);




  // --- API Integrations ---

  const fetchCaseSummary = async (userId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile?user_id=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setCaseSummary(data.summary);
      }
    } catch (e) {
      console.error('Failed to fetch case summary', e);
    }
  };

  const fetchConversations = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/conversations?user_id=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (e) {
      console.error('Failed to fetch conversations', e);
    }
  };

  const loadConversation = async (convId) => {
    stopTypewriter();
    if (!user) {
      const localConvs = JSON.parse(localStorage.getItem('mindbridge_guest_conversations') || '[]');
      const found = localConvs.find(c => c.id === convId);
      if (found) {
        setCurrentConvId(convId);
        setMessages(found.messages);
        setLastMetrics(null);
        setActiveTab('chat');
      }
      return;
    }
    setIsLoading(true);
    setError(null);
    setCurrentConvId(convId);
    setActiveTab('chat');
    try {
      const res = await fetch(`${API_BASE_URL}/api/conversations/${convId}?user_id=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
        // Reset last metric to avoid stale metrics
        setLastMetrics(null);
      }
    } catch (e) {
      console.error('Failed to load conversation', e);
      setError('Could not load chat history.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    
    const emailLower = authForm.username.trim().toLowerCase();
    if (!emailLower.endsWith('@mtu.edu.ng')) {
      setAuthError('Access restricted. Please use a valid MTU email address ending with @mtu.edu.ng');
      return;
    }

    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body = authMode === 'login'
      ? { username: emailLower, password: authForm.password }
      : { username: emailLower, password: authForm.password, first_name: authForm.firstName };

    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Authentication failed');
      }

      const data = await res.json();
      setUser(data);
      localStorage.setItem('mindbridge_user', JSON.stringify(data));
      // Store current UTC date for midnight GMT logout boundary
      const loginDate = new Date().toISOString().split('T')[0];
      localStorage.setItem('mindbridge_login_date_utc', loginDate);
      
      setShowAuthModal(false);
      setAuthForm({ username: '', password: '', firstName: '' });
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('mindbridge_user');
    localStorage.removeItem('mindbridge_login_date_utc');
    clearChat();
  };

  const checkCrisisKeywords = (text) => {
    const pattern = /(suicide|die|kill myself|harm myself|end it all)/i;
    return pattern.test(text);
  };

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    if (!textToSend) setInput('');
    setError(null);

    // Crisis Triage Trigger
    if (checkCrisisKeywords(query)) {
      setShowCrisisModal(true);
    }

    // Add User bubble
    const userMessage = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    let guestConvId = currentConvId;
    if (!user) {
      if (!guestConvId) {
        guestConvId = Date.now();
        setCurrentConvId(guestConvId);
      }
      
      setConversations(prev => {
        let updatedConvs = [...prev];
        const existing = updatedConvs.find(c => c.id === guestConvId);
        if (!existing) {
          const title = query.slice(0, 30) + (query.length > 30 ? '...' : '');
          updatedConvs = [
            { id: guestConvId, title, messages: [userMessage] },
            ...updatedConvs
          ];
        } else {
          updatedConvs = updatedConvs.map(c => {
            if (c.id === guestConvId) {
              return { ...c, messages: [...c.messages, userMessage] };
            }
            return c;
          });
        }
        localStorage.setItem('mindbridge_guest_conversations', JSON.stringify(updatedConvs));
        return updatedConvs;
      });
    }

    try {
      const payload = {
        message: query,
        conversation_id: user ? currentConvId : null,
        user_id: user ? user.id : null
      };

      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to connect to server');
      }

      const data = await response.json();

      // Update current conversation ID if created dynamically (for logged-in users)
      if (user && data.conversation_id && !currentConvId) {
        setCurrentConvId(data.conversation_id);
        fetchConversations();
      }

      const assistantMsg = {
        role: 'assistant',
        content: data.response,
        engine: data.engine,
        emotion: data.emotion
      };

      // Turn off loading indicator and trigger typewriter streaming
      setIsLoading(false);
      startTypewriterAnimation(data.response, assistantMsg, data, guestConvId);

      // Update metrics
      setLastMetrics({
        emotion: data.emotion,
        probs: data.probabilities,
        explanation: data.explanation
      });

    } catch (err) {
      console.error(err);
      setError('Connection to backend lost. Please make sure the Python server is running.');
      
      const fallbackMsg = {
        role: 'assistant',
        content: "I'm having trouble connecting to my backend brain, but I'm still here. How can I support you today?",
        engine: 'Offline Client Fallback'
      };
      
      setIsLoading(false);
      startTypewriterAnimation(fallbackMsg.content, fallbackMsg, null, guestConvId);
      
      if (!user) {
        setConversations(prev => {
          const updatedConvs = prev.map(c => {
            if (c.id === guestConvId) {
              return { ...c, messages: [...c.messages, fallbackMsg] };
            }
            return c;
          });
          localStorage.setItem('mindbridge_guest_conversations', JSON.stringify(updatedConvs));
          return updatedConvs;
        });
      }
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

  const startNewChat = () => {
    stopTypewriter();
    setMessages([]);
    setCurrentConvId(null);
    setLastMetrics(null);
    setError(null);
    setActiveTab('chat');
    const name = user ? user.first_name : 'student';
    const greetingsList = generateGreetings(name);
    const randomGreeting = greetingsList[Math.floor(Math.random() * greetingsList.length)];
    setGreeting(randomGreeting);
  };

  const clearChat = () => {
    stopTypewriter();
    setMessages([]);
    setCurrentConvId(null);
    setLastMetrics(null);
    setError(null);
    const name = user ? user.first_name : 'student';
    const greetingsList = generateGreetings(name);
    const randomGreeting = greetingsList[Math.floor(Math.random() * greetingsList.length)];
    setGreeting(randomGreeting);
  };

  // --- Journal Integrations ---

  const fetchJournals = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/journals?user_id=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setJournals(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadJournal = (j) => {
    setActiveJournal(j);
    setJournalTitle(j.title);
    setJournalContent(j.content);
  };

  const handleNewJournal = () => {
    setActiveJournal(null);
    setJournalTitle('');
    setJournalContent('');
  };

  const handleSaveJournal = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!journalTitle.trim()) return;

    try {
      const payload = {
        user_id: user.id,
        title: journalTitle,
        content: journalContent,
        journal_id: activeJournal ? activeJournal.id : null
      };

      const res = await fetch(`${API_BASE_URL}/api/journals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        fetchJournals();
        // Set loaded journal to active
        setActiveJournal({ id: data.id, title: journalTitle, content: journalContent });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteJournal = async (journalId) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/journals/${journalId}?user_id=${user.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchJournals();
        handleNewJournal();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredConversations = conversations.filter(c => 
    c.title && c.title.toLowerCase().includes(chatSearchQuery.toLowerCase())
  );

  if (!user) {
    return (
      <div className="landing-container">
        <div className="landing-card-wrapper">
          <div className="landing-hero-section">
            <div className="landing-logo-container">
              <img src="/logo.png" alt="MindBridge Logo" className="landing-logo" />
            </div>
            <h1 className="landing-title">MindBridge</h1>
            <p className="landing-subtitle">MTU Student Triage Companion</p>
            <p className="landing-description">
              A private, secure space to analyze emotions, journal thoughts, and seek guidance using our advanced CBT chatbot.
            </p>
          </div>
          
          <div className="landing-auth-section">
            <div className="landing-auth-card">
              <h2 className="landing-auth-title">
                {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="landing-auth-subtitle">
                {authMode === 'login' 
                  ? 'Sign in to access your chat history and journal' 
                  : 'Register to get started with your private portal'}
              </p>
              
              <form onSubmit={handleAuthSubmit} className="modal-form" style={{ marginTop: '16px' }}>
                {authError && (
                  <div className="auth-error-box">
                    {authError}
                  </div>
                )}

                {authMode === 'register' && (
                  <div className="form-group" style={{ marginBottom: '14px' }}>
                    <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.03em', display: 'block', marginBottom: '6px' }}>First Name</label>
                    <input
                      type="text"
                      required
                      value={authForm.firstName}
                      onChange={(e) => setAuthForm({ ...authForm, firstName: e.target.value })}
                      className="form-input"
                      placeholder="Alex"
                    />
                  </div>
                )}

                 <div className="form-group" style={{ marginBottom: '14px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.03em', display: 'block', marginBottom: '6px' }}>MTU Email (@mtu.edu.ng)</label>
                  <input
                    type="email"
                    required
                    value={authForm.username}
                    onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                    className="form-input"
                    placeholder="student@mtu.edu.ng"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.03em', display: 'block', marginBottom: '6px' }}>Password</label>
                  <input
                    type="password"
                    required
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    className="form-input"
                    placeholder="••••••••"
                  />
                </div>

                <button type="submit" className="auth-submit-btn" style={{ padding: '12px', background: 'var(--primary-blue)', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'background-color 0.2s', width: '100%' }}>
                  {authMode === 'login' ? 'Login' : 'Sign Up'}
                </button>
              </form>

              <p className="auth-toggle-text" style={{ marginTop: '16px', fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center' }}>
                {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
                <button
                  onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}
                  className="auth-toggle-link"
                  style={{ background: 'none', border: 'none', color: 'var(--primary-blue)', fontWeight: '700', cursor: 'pointer', padding: 0 }}
                >
                  {authMode === 'login' ? 'Register' : 'Login'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Mobile Sidebar backdrop overlay */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* 1. LEFT PANEL: Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-top-wrapper">
          {/* Header & Logo */}
          <div className="sidebar-header">
            <img src="/logo.png" alt="MindBridge Logo" className="sidebar-logo" />
            <div className="logo-text-area" style={{ flexGrow: 1 }}>
              <h1 className="logo-title">MindBridge</h1>
              <p className="logo-subtitle">MTU Student Triage Companion</p>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="sidebar-close-btn"
              title="Close Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Action Button */}
          <button
            onClick={() => { startNewChat(); setIsSidebarOpen(false); }}
            className="new-chat-btn"
          >
            <SquarePen className="w-4 h-4" /> New chat
          </button>

          {/* Search bar */}
          {(!isSearching && !chatSearchQuery) ? (
            <button
              onClick={() => {
                setIsSearching(true);
                setTimeout(() => {
                  if (searchInputRef.current) {
                    searchInputRef.current.focus();
                  }
                }, 50);
              }}
              className="nav-item search-trigger-btn"
            >
              <Search className="w-4 h-4" />
              <span>Search chats</span>
            </button>
          ) : (
            <div className="search-wrapper-active">
              <Search className="search-icon-active" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search chats..."
                value={chatSearchQuery}
                onChange={(e) => setChatSearchQuery(e.target.value)}
                onBlur={() => {
                  if (!chatSearchQuery) {
                    setIsSearching(false);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setChatSearchQuery('');
                    setIsSearching(false);
                  }
                }}
                className="sidebar-search-active-input"
              />
              <button
                onMouseDown={(e) => {
                  e.preventDefault();
                }}
                onClick={() => {
                  setChatSearchQuery('');
                  setIsSearching(false);
                }}
                className="search-clear-btn"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="nav-list">
            <button
              onClick={() => { setActiveTab('journal'); setIsSidebarOpen(false); }}
              className={`nav-item ${activeTab === 'journal' ? 'active-green' : ''}`}
            >
              <BookOpen className="w-4 h-4" /> Journal
            </button>
            <button
              onClick={() => { setShowSettingsModal(true); setIsSidebarOpen(false); }}
              className="nav-item"
            >
              <Sliders className="w-4 h-4" /> Settings
            </button>
          </nav>

          {/* Recent Chats */}
          {conversations.length > 0 && (
            <div>
              <p className="sidebar-section-title">Recent Chats</p>
              <div className="recent-list">
                {filteredConversations.length === 0 ? (
                  <div className="search-empty-text">No matches found</div>
                ) : (
                  filteredConversations.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => { loadConversation(c.id); setIsSidebarOpen(false); }}
                      className={`recent-item ${currentConvId === c.id ? 'active' : ''}`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" style={{ flexShrink: 0 }} />
                      <span className="recent-text">{c.title}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <button onClick={() => { setShowCrisisModal(true); setIsSidebarOpen(false); }} className="sidebar-sos-btn">
            <ShieldAlert className="w-4 h-4" style={{ width: '15px', height: '15px' }} /> Urgent Help (SOS)
          </button>

          <div className="sidebar-footer-links">
            <button className="nav-item nav-item-footer" onClick={() => { setShowHelpModal(true); setIsSidebarOpen(false); }}>
              <HelpCircle className="w-4 h-4" style={{ width: '14px', height: '14px' }} /> Help
            </button>
            <button className="nav-item nav-item-footer" onClick={() => { setShowFaqModal(true); setIsSidebarOpen(false); }}>
              <Info className="w-4 h-4" style={{ width: '14px', height: '14px' }} /> FAQs
            </button>
            <button className="nav-item nav-item-footer" onClick={() => { setShowPrivacyModal(true); setIsSidebarOpen(false); }}>
              <Lock className="w-4 h-4" style={{ width: '14px', height: '14px' }} /> Privacy
            </button>
          </div>

          <p className="sidebar-footer-text">
            MindBridge Chatbot · Mountain Top University Student Support.
          </p>
        </div>
      </aside>

      {/* 2. MIDDLE CONTENT LAYER */}

      {/* VIEW A: CHAT LAYER */}
      {activeTab === 'chat' && (
        <main className="main-content">
          <InteractiveBackground />
          {/* Header actions */}
          <header className="main-header">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="sidebar-toggle-btn"
              title="Open Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="header-status">
              <div className="pulse-indicator"></div>
              <h2 className="header-status-title">MindBridge</h2>
            </div>

            <div className="header-actions">
              {error && (
                <div className="header-error-badge">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{error}</span>
                </div>
              )}
              <button onClick={() => setShowCrisisModal(true)} className="sos-btn">SOS</button>

              {user ? (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="profile-btn logged-in"
                  title={`Logged in as ${user.first_name}`}
                >
                  <span style={{ fontSize: '12.5px', fontWeight: '700' }}>
                    {user.first_name[0].toUpperCase()}
                  </span>
                </button>
              ) : (
                <button
                  onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                  className="profile-btn"
                  title="Click to Log in"
                >
                  <User className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                </button>
              )}
            </div>
          </header>

          <div className="chat-area">
            {messages.length === 0 ? (
              /* MOCKUP WELCOME LANDING STATE */
              <div className="welcome-container">
                <h2 className="welcome-title">
                  {greeting}
                </h2>
                <p className="welcome-desc">
                  This space is strictly for Mountain Top University students. Take a breath, and share what's on your mind. I'm here to listen and support you.
                </p>

                {/* Rolling student-inclined suggestions */}
                <div className="rolling-suggestions-container">
                  <div className="rolling-suggestions-row to-left">
                    <div className="rolling-track">
                      {suggestionsRow1.map((s, i) => (
                        <button
                          key={`row1-${i}`}
                          onClick={() => handleSend(s.prompt)}
                          className="suggestion-pill"
                          type="button"
                        >
                          {s.label}
                        </button>
                      ))}
                      {suggestionsRow1.map((s, i) => (
                        <button
                          key={`row1-dup-${i}`}
                          onClick={() => handleSend(s.prompt)}
                          className="suggestion-pill"
                          aria-hidden="true"
                          type="button"
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rolling-suggestions-row to-right">
                    <div className="rolling-track">
                      {suggestionsRow2.map((s, i) => (
                        <button
                          key={`row2-${i}`}
                          onClick={() => handleSend(s.prompt)}
                          className="suggestion-pill"
                          type="button"
                        >
                          {s.label}
                        </button>
                      ))}
                      {suggestionsRow2.map((s, i) => (
                        <button
                          key={`row2-dup-${i}`}
                          onClick={() => handleSend(s.prompt)}
                          className="suggestion-pill"
                          aria-hidden="true"
                          type="button"
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Lifted Chat Input Bar for New Chat */}
                <div className="lifted-chat-bar-wrapper">
                  <div className="input-container">
                    {recordingState === 'recording' || recordingState === 'paused' ? (
                      <>
                        <div className="recording-status">
                          <span className="recording-dot" style={{ backgroundColor: recordingState === 'paused' ? '#eab308' : '#ef4444' }}></span>
                          <span className="recording-time">
                            {recordingState === 'paused' ? 'Recording Paused' : 'Recording Voice Note'}... {formatDuration(recordingDuration)}
                          </span>
                          <div className="recording-waveform">
                            <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                            <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                            <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                            <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                            <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                          </div>
                        </div>
                        <button
                          onClick={recordingState === 'paused' ? resumeRecordingVoiceNote : pauseRecordingVoiceNote}
                          className="mic-btn"
                          title={recordingState === 'paused' ? "Resume Recording" : "Pause Recording"}
                        >
                          {recordingState === 'paused' ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                          )}
                        </button>
                        <button
                          onClick={stopRecordingVoiceNote}
                          className="mic-btn"
                          title="Stop and Preview"
                          style={{ color: '#dc2626' }}
                        >
                          <Square className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                        </button>
                        <button
                          onClick={cancelRecordingVoiceNote}
                          className="mic-btn cancel-record-btn"
                          title="Discard Recording"
                        >
                          <X className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                        </button>
                        <button
                          onClick={sendVoiceNoteDirectly}
                          className="send-btn stop-send-record-btn"
                          title="Send Now"
                        >
                          <Send className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                        </button>
                      </>
                    ) : recordingState === 'review' ? (
                      <>
                        <div className="recording-status" style={{ flex: 1 }}>
                          <span style={{ fontSize: '13px', color: 'var(--text-dim)', marginRight: '8px' }}>Preview voice note:</span>
                          <CustomVoicePlayer src={reviewAudioUrl} />
                        </div>
                        <button
                          onClick={cancelRecordingVoiceNote}
                          className="mic-btn cancel-record-btn"
                          title="Discard Note"
                        >
                          <X className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                        </button>
                        <button
                          onClick={sendVoiceNoteAfterReview}
                          className="send-btn stop-send-record-btn"
                          title="Send Voice Note"
                        >
                          <Send className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                        </button>
                      </>
                    ) : (
                      <>
                        <textarea
                          ref={chatInputRef}
                          rows={1}
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={handleKeyPress}
                          placeholder="Tell me what's on your mind..."
                          disabled={isLoading || isTypingResponse}
                          className="chat-textarea"
                        />
                        <button
                          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                          className="mic-btn"
                          title="Choose Emoji"
                          disabled={isLoading || isTypingResponse}
                          style={{ marginRight: '4px' }}
                        >
                          <Smile className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                        </button>
                        <button
                          onClick={toggleListening}
                          className={`mic-btn ${isListening ? 'listening' : ''}`}
                          title={isListening ? "Listening..." : "Dictate (Voice-to-Text)"}
                          disabled={isLoading || isTypingResponse}
                        >
                          <Mic className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                        </button>
                        <button
                          onClick={startRecordingVoiceNote}
                          className="mic-btn"
                          title="Record Voice Note"
                          disabled={isLoading || isTypingResponse}
                          style={{ marginRight: '8px' }}
                        >
                          <Radio className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                        </button>
                        <button
                          onClick={() => handleSend()}
                          disabled={isLoading || isTypingResponse || !input.trim()}
                          className="send-btn"
                        >
                          <ArrowUp className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                        </button>
                        
                        {showEmojiPicker && (
                          <div className="emoji-picker-popover">
                            <div className="emoji-picker-tabs">
                              {EMOJI_CATEGORIES.map((cat, idx) => (
                                <button
                                  key={cat.name}
                                  type="button"
                                  onClick={() => setActiveEmojiCategory(idx)}
                                  className={`emoji-picker-tab-btn ${activeEmojiCategory === idx ? 'active' : ''}`}
                                  title={cat.name}
                                >
                                  {cat.icon}
                                </button>
                              ))}
                            </div>
                            <div className="emoji-picker-content">
                              <div className="emoji-grid">
                                {EMOJI_CATEGORIES[activeEmojiCategory].emojis.map((emoji, eidx) => (
                                  <button
                                    key={`${emoji}-${eidx}`}
                                    type="button"
                                    onClick={() => {
                                      setInput(prev => prev + emoji.trim());
                                      setShowEmojiPicker(false);
                                      chatInputRef.current?.focus();
                                    }}
                                    className="emoji-btn-item"
                                  >
                                    {emoji.trim()}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <p className="input-footnote">Everything you share is private and encrypted.</p>
                </div>
              </div>
            ) : (
              /* ACTIVE SESSION BUBBLES */
              <div className="chat-list">
                {messages.map((m, index) => {
                  const isUser = m.role === 'user';
                  return (
                    <div
                      key={index}
                      className={`message-row ${isUser ? 'user' : 'assistant'}`}
                    >
                      <div className="message-bubble-wrapper">
                        <div className={`message-bubble ${isUser ? 'user' : 'assistant'}`}>
                          {isUser ? (
                            m.content.startsWith('[AUDIO_NOTE] ') ? (
                              (() => {
                                const audioData = m.content.substring('[AUDIO_NOTE] '.length);
                                const idx = audioData.indexOf('|');
                                let audioUrl = audioData;
                                let transcript = '';
                                if (idx !== -1) {
                                  audioUrl = audioData.substring(0, idx);
                                  transcript = audioData.substring(idx + 1);
                                }
                                const fullUrl = audioUrl.startsWith('data:') ? audioUrl : (audioUrl.startsWith('/uploads/') ? `${API_BASE_URL}${audioUrl}` : audioUrl);
                                return (
                                  <div className="voice-note-bubble-content">
                                    <CustomVoicePlayer src={fullUrl} />
                                    {transcript && (
                                      <div className="voice-note-transcript">
                                        <em>"{transcript}"</em>
                                      </div>
                                    )}
                                  </div>
                                );
                              })()
                            ) : (
                              <span style={{ whiteSpace: 'pre-wrap' }}>{m.content}</span>
                            )
                          ) : (
                            formatMessageContent(m.content)
                          )}
                        </div>

                        {/* Action Row containing metadata, copy, and read aloud buttons */}
                        <div className="message-meta-row">
                          {!isUser && m.engine && (
                            <div className="message-meta" style={{ margin: 0 }}>
                              <MessageSquare className="w-3 h-3" style={{ width: '12px', height: '12px' }} />
                              <span>Served via: <strong>{m.engine}</strong></span>
                            </div>
                          )}
                          <button
                            onClick={() => handleCopyText(m.content, index)}
                            className="message-meta-btn"
                          >
                            {copiedMessageIndex === index ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" style={{ width: '12px', height: '12px' }} />
                                <span style={{ color: 'var(--accent-green-text)', fontWeight: '600' }}>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          {/* Read Aloud button (only for bot responses) */}
                          {!isUser && (
                            <button
                              onClick={() => handleToggleSpeak(m.content, index)}
                              className="message-meta-btn"
                              title={speakingMessageIndex === index ? "Stop reading" : "Read aloud"}
                            >
                              {speakingMessageIndex === index ? (
                                <>
                                  <Square className="w-3 h-3 text-rose-600" style={{ width: '12px', height: '12px' }} />
                                  <span style={{ color: '#be123c', fontWeight: '600' }}>Stop</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" style={{ width: '14px', height: '14px' }} />
                                  <span>Read Aloud</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Streaming active reply */}
                {activeStreamingText && (
                  <div className="message-row assistant">
                    <div className="message-bubble-wrapper">
                      <div className="message-bubble assistant">
                        {formatMessageContent(activeStreamingText)}
                        <span className="streaming-cursor">|</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Loading indicator */}
                {isLoading && (
                  <div className="message-row assistant">
                    <div className="message-bubble-wrapper">
                      <div className="message-bubble assistant" style={{ padding: '12px 0' }}>
                        <div className="typing-dots">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Chat Input Footer */}
          {messages.length > 0 && (
            <footer className="chat-footer">
              <div className="input-container">
                {recordingState === 'recording' || recordingState === 'paused' ? (
                  <>
                    <div className="recording-status">
                      <span className="recording-dot" style={{ backgroundColor: recordingState === 'paused' ? '#eab308' : '#ef4444' }}></span>
                      <span className="recording-time">
                        {recordingState === 'paused' ? 'Recording Paused' : 'Recording Voice Note'}... {formatDuration(recordingDuration)}
                      </span>
                      <div className="recording-waveform">
                        <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                        <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                        <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                        <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                        <span className={`bar ${recordingState === 'paused' ? 'paused' : ''}`}></span>
                      </div>
                    </div>
                    <button
                      onClick={recordingState === 'paused' ? resumeRecordingVoiceNote : pauseRecordingVoiceNote}
                      className="mic-btn"
                      title={recordingState === 'paused' ? "Resume Recording" : "Pause Recording"}
                    >
                      {recordingState === 'paused' ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                      )}
                    </button>
                    <button
                      onClick={stopRecordingVoiceNote}
                      className="mic-btn"
                      title="Stop and Preview"
                      style={{ color: '#dc2626' }}
                    >
                      <Square className="w-4 h-4" style={{ width: '16px', height: '16px' }} />
                    </button>
                    <button
                      onClick={cancelRecordingVoiceNote}
                      className="mic-btn cancel-record-btn"
                      title="Discard Recording"
                    >
                      <X className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </button>
                    <button
                      onClick={sendVoiceNoteDirectly}
                      className="send-btn stop-send-record-btn"
                      title="Send Now"
                    >
                      <Send className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </button>
                  </>
                ) : recordingState === 'review' ? (
                  <>
                    <div className="recording-status" style={{ flex: 1 }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-dim)', marginRight: '8px' }}>Preview voice note:</span>
                      <CustomVoicePlayer src={reviewAudioUrl} />
                    </div>
                    <button
                      onClick={cancelRecordingVoiceNote}
                      className="mic-btn cancel-record-btn"
                      title="Discard Note"
                    >
                      <X className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </button>
                    <button
                      onClick={sendVoiceNoteAfterReview}
                      className="send-btn stop-send-record-btn"
                      title="Send Voice Note"
                    >
                      <Send className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </button>
                  </>
                ) : (
                  <>
                    <textarea
                      ref={chatInputRef}
                      rows={1}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Tell me what's on your mind..."
                      disabled={isLoading || isTypingResponse}
                      className="chat-textarea"
                    />
                    <button
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="mic-btn"
                      title="Choose Emoji"
                      disabled={isLoading || isTypingResponse}
                      style={{ marginRight: '4px' }}
                    >
                      <Smile className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </button>
                    <button
                      onClick={toggleListening}
                      className={`mic-btn ${isListening ? 'listening' : ''}`}
                      title={isListening ? "Listening..." : "Dictate (Voice-to-Text)"}
                      disabled={isLoading || isTypingResponse}
                    >
                      <Mic className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </button>
                    <button
                      onClick={startRecordingVoiceNote}
                      className="mic-btn"
                      title="Record Voice Note"
                      disabled={isLoading || isTypingResponse}
                      style={{ marginRight: '8px' }}
                    >
                      <Radio className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </button>
                    <button
                      onClick={() => handleSend()}
                      disabled={isLoading || isTypingResponse || !input.trim()}
                      className="send-btn"
                    >
                      <ArrowUp className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </button>
                    
                    {showEmojiPicker && (
                      <div className="emoji-picker-popover">
                        <div className="emoji-picker-tabs">
                          {EMOJI_CATEGORIES.map((cat, idx) => (
                            <button
                              key={cat.name}
                              type="button"
                              onClick={() => setActiveEmojiCategory(idx)}
                              className={`emoji-picker-tab-btn ${activeEmojiCategory === idx ? 'active' : ''}`}
                              title={cat.name}
                            >
                              {cat.icon}
                            </button>
                          ))}
                        </div>
                        <div className="emoji-picker-content">
                          <div className="emoji-grid">
                            {EMOJI_CATEGORIES[activeEmojiCategory].emojis.map((emoji, eidx) => (
                              <button
                                key={`${emoji}-${eidx}`}
                                type="button"
                                onClick={() => {
                                  setInput(prev => prev + emoji.trim());
                                  setShowEmojiPicker(false);
                                  chatInputRef.current?.focus();
                                }}
                                className="emoji-btn-item"
                              >
                                {emoji.trim()}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
              <p className="input-footnote">Everything you share is private and encrypted.</p>
            </footer>
          )}
        </main>
      )}

      {/* VIEW B: JOURNAL VIEW */}
      {activeTab === 'journal' && (
        <main className="main-content">
          <InteractiveBackground />
          <header className="main-header">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="sidebar-toggle-btn"
              title="Open Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="header-status">
              <BookOpen className="w-5 h-5 text-[#2d556e]" />
              <h2 className="header-status-title">Personal Digital Journal</h2>
            </div>
            {user && (
              <button onClick={handleLogout} className="journal-logout-btn">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            )}
          </header>

          <div className="journal-view">
            {/* Journal Sidebar */}
            <div className="journal-sidebar">
              <div className="journal-header-wrapper">
                <span className="sidebar-section-title" style={{ margin: 0 }}>Entries</span>
                <button
                  onClick={handleNewJournal}
                  className="send-btn"
                  style={{ width: '28px', height: '28px' }}
                  title="New Entry"
                >
                  <Plus className="w-4.5 h-4.5" />
                </button>
              </div>

              {user ? (
                <div className="journal-list">
                  {journals.length === 0 ? (
                    <div style={{ fontSize: '12px', color: 'var(--text-dim)', textAlign: 'center', padding: '24px 0' }}>
                      No entries found. Write your first thought!
                    </div>
                  ) : (
                    journals.map((j) => (
                      <div
                        key={j.id}
                        onClick={() => loadJournal(j)}
                        className={`journal-item ${activeJournal && activeJournal.id === j.id ? 'active' : ''}`}
                      >
                        <h4 className="journal-item-title">{j.title}</h4>
                        <span className="journal-item-date">
                          {new Date(j.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div style={{ fontSize: '12px', color: 'var(--text-dim)', textAlign: 'center', padding: '32px 12px' }}>
                  Please login to view or save journal entries.
                </div>
              )}
            </div>

            {/* Journal Editor */}
            <div className="journal-editor">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Untitled Entry"
                  value={journalTitle}
                  onChange={(e) => setJournalTitle(e.target.value)}
                  className="journal-title-input"
                />

                <div style={{ display: 'flex', gap: '8px' }}>
                  {activeJournal && (
                    <button
                      onClick={() => handleDeleteJournal(activeJournal.id)}
                      className="control-btn"
                      style={{ padding: '8px', color: '#dc2626', borderColor: 'rgba(220,38,38,0.1)' }}
                      title="Delete Entry"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={handleSaveJournal}
                    disabled={!journalTitle.trim()}
                    className="nav-item active-blue"
                    style={{ padding: '8px 16px', fontSize: '13px', width: 'auto' }}
                  >
                    Save Entry
                  </button>
                </div>
              </div>

              <textarea
                placeholder="Write down what is on your mind today... How was your mood? What did you accomplish?"
                value={journalContent}
                onChange={(e) => setJournalContent(e.target.value)}
                className="journal-body-input"
              />
            </div>
          </div>
        </main>
      )}



      {/* MODAL: Settings */}
      {showSettingsModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-icon-wrapper" style={{ backgroundColor: 'var(--primary-blue-glow)', color: 'var(--primary-blue)', border: '1px solid var(--panel-border)' }}>
                <Sliders className="w-7 h-7" style={{ width: '28px', height: '28px' }} />
              </div>
              <div>
                <h3 className="modal-title">Interface Settings</h3>
                <p className="modal-subtitle">Configure your MindBridge environment.</p>
              </div>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="modal-action-card">
                <div>
                  <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Explainability</h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Expose local ML model charts and emotion weights</p>
                </div>
                <button
                  onClick={() => setIsAdminMode(!isAdminMode)}
                  className={`modal-action-btn ${isAdminMode ? 'primary' : 'secondary'}`}
                  style={{ minWidth: '90px', justifyContent: 'center' }}
                >
                  {isAdminMode ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              <div className="modal-action-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Read Aloud Voice</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Choose the voice for reading bot responses</p>
                  </div>
                </div>
                <select
                  value={selectedVoiceName}
                  onChange={(e) => {
                    setSelectedVoiceName(e.target.value);
                    localStorage.setItem('mindbridge_tts_voice', e.target.value);
                  }}
                  className="voice-select-dropdown"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--panel-border)',
                    background: 'var(--bg-glass-card, #ffffff)',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                >
                  {availableVoices.map((v, i) => (
                    <option key={i} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>

              {user && (
                <div className="modal-action-card">
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Logout Session</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Sign out of {user.first_name}'s secure account</p>
                  </div>
                  <button
                    onClick={() => { handleLogout(); setShowSettingsModal(false); }}
                    className="modal-action-btn secondary"
                    style={{ color: '#dc2626', borderColor: 'rgba(220, 38, 38, 0.2)' }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="modal-close-btn"
              >
                Close Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. RIGHT PANEL: Explainability Dashboard (Toggled via settings) */}
      {isAdminMode && (
        <aside className="dashboard-sidebar">
          <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sliders className="w-5 h-5 text-[#2d556e]" style={{ width: '20px', height: '20px' }} />
              <h2 className="dashboard-title">Explainability Dashboard</h2>
            </div>
            <button
              onClick={() => setIsAdminMode(false)}
              className="dashboard-close-btn"
              title="Close Dashboard"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {lastMetrics ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Emotion classification metric */}
              <div className="metric-card">
                <p className="metric-label">Inferred Emotional State</p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                  <h3 className="metric-value" style={{ color: getEmotionColor(lastMetrics.emotion) }}>
                    {lastMetrics.emotion}
                  </h3>
                  <span style={{ fontSize: '11px', color: 'var(--primary-blue)', fontWeight: '600' }}>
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
                    const colorVar = getEmotionColor(emotion);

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
                              backgroundColor: colorVar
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
                                  backgroundColor: 'var(--color-neutral)'
                                }}
                              />
                            ) : (
                              <div
                                className="explain-bar-fill"
                                style={{
                                  right: '50%',
                                  width: `${normPct / 2}%`,
                                  backgroundColor: 'var(--color-stress)'
                                }}
                              />
                            )}
                          </div>

                          {/* Weight Numeric */}
                          <div className="explain-weight" style={{ color: isPositive ? 'var(--color-neutral)' : 'var(--color-stress)' }}>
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

            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <p>
                We've noticed you might be going through an exceptionally heavy or painful time. Because MindBridge is an AI assistant, it cannot replace human professional crisis counseling.
              </p>
              <p>
                Please connect with trained, compassionate support staff on campus or national professionals immediately:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
                <div className="modal-action-card">
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>MTU Support Line</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>General Support: +234 805 345 7707</p>
                  </div>
                  <a href="tel:+2348053457707" className="modal-action-btn primary">
                    Call Support <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="modal-action-card">
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>MTU ODeL Center / Student Support</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Inquiries & Emergency: +234 810 367 5081</p>
                  </div>
                  <a href="tel:+2348103675081" className="modal-action-btn primary">
                    Call Support <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="modal-action-card">
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>MANI Mental Health Hotline (Nigeria)</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Call 0809 111 6264 or 0811 168 0686</p>
                  </div>
                  <a href="tel:+2348091116264" className="modal-action-btn secondary">
                    Call MANI <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="modal-action-card">
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>SURPIN Suicide Prevention Initiative</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Toll-free crisis line: 0800 078 7746</p>
                  </div>
                  <a href="tel:08000787746" className="modal-action-btn secondary">
                    Call SURPIN <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="modal-action-card">
                  <div>
                    <h4 style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>National Emergency Number</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>Toll-free police & health emergencies</p>
                  </div>
                  <a href="tel:112" className="modal-action-btn secondary">
                    Dial 112 <ExternalLink className="w-3.5 h-3.5" />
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

      {/* MODAL: Help & Resources */}
      {showHelpModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-icon-wrapper" style={{ backgroundColor: 'var(--primary-blue-glow)', color: 'var(--primary-blue)', border: '1px solid var(--panel-border)' }}>
                <HelpCircle className="w-7 h-7" style={{ width: '28px', height: '28px' }} />
              </div>
              <div>
                <h3 className="modal-title">MindBridge Help Desk</h3>
                <p className="modal-subtitle">Guide to using the student mental health companion.</p>
              </div>
            </div>

            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h4 style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)', marginBottom: '6px' }}>What is MindBridge?</h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    MindBridge is a 24/7 supplementary triage companion for Mountain Top University students. It uses Cognitive Behavioral Therapy (CBT) principles to help you process stress, anxiety, or heavy academic workloads.
                  </p>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                  <h4 style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)', marginBottom: '6px' }}>How to interact:</h4>
                  <ul style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.6', paddingLeft: '20px', margin: 0 }}>
                    <li><strong>Chat:</strong> Vent, seek guidance, or reflect on academic stressors and thoughts.</li>
                    <li><strong>Journal:</strong> Log local private entries to track your emotions over time.</li>
                  </ul>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                  <h4 style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)', marginBottom: '6px' }}>Further Student Welfare Contacts:</h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '10px' }}>
                    For additional administrative, hostel, or personal counseling questions:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', background: '#f8fafc', padding: '10px 14px', borderRadius: '10px' }}>
                      <span>Student Affairs Unit:</span>
                      <a href="mailto:support@mtu.edu.ng" style={{ color: 'var(--primary-blue)', fontWeight: '700', textDecoration: 'none' }}>support@mtu.edu.ng</a>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', background: '#f8fafc', padding: '10px 14px', borderRadius: '10px' }}>
                      <span>Medical Centre Help Desk:</span>
                      <strong style={{ color: 'var(--text-primary)' }}>+234 805 345 7707</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setShowHelpModal(false)}
                className="modal-close-btn"
              >
                Close Help Desk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Frequently Asked Questions (FAQs) */}
      {showFaqModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-icon-wrapper" style={{ backgroundColor: 'var(--primary-blue-glow)', color: 'var(--primary-blue)', border: '1px solid var(--panel-border)' }}>
                <Info className="w-7 h-7" style={{ width: '28px', height: '28px' }} />
              </div>
              <div>
                <h3 className="modal-title">Frequently Asked Questions</h3>
                <p className="modal-subtitle">Quick answers to common questions about MindBridge.</p>
              </div>
            </div>

            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <div className="faq-list">
                {FAQ_ITEMS.map((faq, index) => {
                  const isExpanded = expandedFaqIndex === index;
                  return (
                    <div key={index} className={`faq-item ${isExpanded ? 'expanded' : ''}`}>
                      <button
                        className="faq-trigger"
                        onClick={() => setExpandedFaqIndex(isExpanded ? null : index)}
                      >
                        <span>{faq.question}</span>
                        <ChevronRight className="faq-icon-arrow w-4 h-4" />
                      </button>
                      <div className="faq-content">
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => {
                  setShowFaqModal(false);
                  setExpandedFaqIndex(null);
                }}
                className="modal-close-btn"
              >
                Close FAQs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Privacy Policy */}
      {showPrivacyModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-icon-wrapper" style={{ backgroundColor: 'var(--primary-blue-glow)', color: 'var(--primary-blue)', border: '1px solid var(--panel-border)' }}>
                <Lock className="w-7 h-7" style={{ width: '28px', height: '28px' }} />
              </div>
              <div>
                <h3 className="modal-title">Privacy & Data Security</h3>
                <p className="modal-subtitle">Your trust and confidentiality are our priority.</p>
              </div>
            </div>

            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h4 style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)', marginBottom: '6px' }}>Is my data secure?</h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    Yes. All conversation transcripts, journal entries, and case summaries are encrypted and stored locally in a secure SQLite database environment.
                  </p>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                  <h4 style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)', marginBottom: '6px' }}>How is my information used?</h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    The dialogue logs are analyzed in real time to classify your emotional state (e.g. stress, anxiety) and provide personalized CBT techniques. A brief summary is generated by Gemini to remember your coping progress on subsequent sign-ins.
                  </p>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                  <h4 style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)', marginBottom: '6px' }}>Clear Choices & Ownership:</h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    You are in complete control of your data. You can log out of your session to lock your transcripts or delete your browser cache at any time. We do not sell or share any student information with third parties.
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="modal-close-btn"
              >
                Close Privacy Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL: User Authentication (Login/Register) / Profile details */}
      {showAuthModal && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ borderTopColor: 'var(--primary-blue)' }}>

            {/* If logged in, show user details & long term clinical summaries */}
            {user ? (
              <div>
                <div className="modal-header">
                  <div className="modal-user-avatar">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="modal-title">Student Profile</h3>
                    <p className="modal-subtitle">Logged in as {user.username}</p>
                  </div>
                </div>

                <div className="modal-user-profile">
                  <h4 className="modal-user-name">{user.first_name}</h4>
                  <p className="modal-user-desc">Academic Triage Identity</p>

                  {/* Case memory history */}
                  <div className="case-summary-box">
                    <h4>AI Clinical Case File (Long-Term Memory)</h4>
                    <div className="case-summary-box-content" style={{ whiteSpace: 'pre-line' }}>
                      {formatCaseSummary(caseSummary) || "No case summaries generated yet. Start chatting to build your clinical memory file."}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '20px' }}>
                  <button onClick={handleLogout} className="modal-close-btn" style={{ color: '#dc2626' }}>
                    Logout Session
                  </button>
                  <button onClick={() => setShowAuthModal(false)} className="nav-item active-blue" style={{ width: 'auto', padding: '8px 18px' }}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* If not logged in, show login/registration forms */
              <div>
                <div className="modal-header">
                  <div className="modal-icon-wrapper" style={{ backgroundColor: 'var(--primary-blue-glow)', borderColor: 'rgba(45,85,110,0.15)', color: 'var(--primary-blue)' }}>
                    <User className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="modal-title">
                      {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
                    </h3>
                    <p className="modal-subtitle">
                      {authMode === 'login' ? 'Enter credentials to load histories' : 'Register to persist conversation files'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleAuthSubmit} className="modal-form">
                  {authError && (
                    <div style={{ color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px 14px', borderRadius: '8px', fontSize: '12.5px', border: '1px solid rgba(220,38,38,0.2)' }}>
                      {authError}
                    </div>
                  )}

                  {authMode === 'register' && (
                    <div className="form-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        required
                        value={authForm.firstName}
                        onChange={(e) => setAuthForm({ ...authForm, firstName: e.target.value })}
                        className="form-input"
                        placeholder="Alex"
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label>MTU Email (@mtu.edu.ng)</label>
                    <input
                      type="email"
                      required
                      value={authForm.username}
                      onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                      className="form-input"
                      placeholder="student@mtu.edu.ng"
                    />
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      required
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      className="form-input"
                      placeholder="••••••••"
                    />
                  </div>

                  <button type="submit" className="auth-submit-btn">
                    {authMode === 'login' ? 'Login' : 'Sign Up'}
                  </button>
                </form>

                <p className="auth-toggle-text">
                  {authMode === 'login' ? "Don't have an account?" : "Already have an account?"}
                  <button
                    onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}
                    className="auth-toggle-link"
                  >
                    {authMode === 'login' ? 'Register' : 'Login'}
                  </button>
                </p>

                <div className="modal-footer" style={{ borderTop: 'none', marginTop: '10px' }}>
                  <button onClick={() => setShowAuthModal(false)} className="modal-close-btn">
                    Cancel
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
