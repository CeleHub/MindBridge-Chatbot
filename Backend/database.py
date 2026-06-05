import sqlite3
import os
import hashlib

DB_DIR = os.path.join(os.path.dirname(__file__), 'data')
DB_PATH = os.path.join(DB_DIR, 'mindbridge.db')

SALT = "mindbridge_secret_salt_1298471"

def get_db_connection():
    os.makedirs(DB_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password: str) -> str:
    return hashlib.sha256((password + SALT).encode('utf-8')).hexdigest()

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            first_name TEXT NOT NULL
        )
    ''')
    
    # 2. Conversations table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')
    
    # 3. Messages table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            conversation_id INTEGER NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            engine TEXT,
            emotion TEXT,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
        )
    ''')
    
    # 4. Case Summaries (Clinical / CBT Case File memory)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS case_summaries (
            user_id INTEGER PRIMARY KEY,
            summary TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')
    
    # 5. Journals table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS journals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')
    
    conn.commit()
    conn.close()

# --- Auth Helpers ---

def register_user(username, password, first_name):
    conn = get_db_connection()
    cursor = conn.cursor()
    password_hash = hash_password(password)
    try:
        cursor.execute(
            'INSERT INTO users (username, password_hash, first_name) VALUES (?, ?, ?)',
            (username.strip().lower(), password_hash, first_name.strip())
        )
        conn.commit()
        user_id = cursor.lastrowid
        conn.close()
        return user_id
    except sqlite3.IntegrityError:
        conn.close()
        return None  # Username already exists

def authenticate_user(username, password):
    conn = get_db_connection()
    cursor = conn.cursor()
    password_hash = hash_password(password)
    cursor.execute(
        'SELECT id, username, first_name FROM users WHERE username = ? AND password_hash = ?',
        (username.strip().lower(), password_hash)
    )
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return None

# --- Conversation & Message Helpers ---

def create_conversation(user_id, title):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO conversations (user_id, title) VALUES (?, ?)',
        (user_id, title)
    )
    conn.commit()
    conv_id = cursor.lastrowid
    conn.close()
    return conv_id

def get_conversations(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'SELECT id, title, created_at FROM conversations WHERE user_id = ? ORDER BY created_at DESC',
        (user_id,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_messages(conversation_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'SELECT role, content, timestamp, engine, emotion FROM messages WHERE conversation_id = ? ORDER BY timestamp ASC',
        (conversation_id,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def save_message(conversation_id, role, content, engine=None, emotion=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO messages (conversation_id, role, content, engine, emotion) VALUES (?, ?, ?, ?, ?)',
        (conversation_id, role, content, engine, emotion)
    )
    conn.commit()
    conn.close()

# --- Long Term Memory (Case Summaries) Helpers ---

def get_case_summary(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT summary FROM case_summaries WHERE user_id = ?', (user_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return row['summary']
    return ""

def save_case_summary(user_id, summary):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'INSERT OR REPLACE INTO case_summaries (user_id, summary) VALUES (?, ?)',
        (user_id, summary)
    )
    conn.commit()
    conn.close()

# --- Journal Helpers ---

def save_journal_entry(user_id, title, content, journal_id=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    if journal_id:
        cursor.execute(
            'UPDATE journals SET title = ?, content = ? WHERE id = ? AND user_id = ?',
            (title, content, journal_id, user_id)
        )
        conn.commit()
        conn.close()
        return journal_id
    else:
        cursor.execute(
            'INSERT INTO journals (user_id, title, content) VALUES (?, ?, ?)',
            (user_id, title, content)
        )
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()
        return new_id

def get_journals(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'SELECT id, title, content, created_at FROM journals WHERE user_id = ? ORDER BY created_at DESC',
        (user_id,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def delete_journal_entry(user_id, journal_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM journals WHERE id = ? AND user_id = ?', (journal_id, user_id))
    conn.commit()
    conn.close()

# Auto-initialize database on file import
init_db()
