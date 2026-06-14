import sqlite3
import os
import hashlib

# Check if PostgreSQL support is available and configured
try:
    import psycopg2
    import psycopg2.extras
    HAS_POSTGRES = True
except ImportError:
    HAS_POSTGRES = False

DATABASE_URL = os.getenv("DATABASE_URL", "")
IS_POSTGRES = HAS_POSTGRES and (DATABASE_URL.startswith("postgres://") or DATABASE_URL.startswith("postgresql://"))

INTEGRITY_ERRORS = (sqlite3.IntegrityError,)
if HAS_POSTGRES:
    INTEGRITY_ERRORS = (sqlite3.IntegrityError, psycopg2.IntegrityError)

DB_DIR = os.path.join(os.path.dirname(__file__), 'data')
DB_PATH = os.path.join(DB_DIR, 'mindbridge.db')

SALT = "mindbridge_secret_salt_1298471"

def get_db_connection():
    if IS_POSTGRES:
        url = DATABASE_URL
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql://", 1)
        conn = psycopg2.connect(url, cursor_factory=psycopg2.extras.RealDictCursor)
        return conn
    else:
        os.makedirs(DB_DIR, exist_ok=True)
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        return conn

def hash_password(password: str) -> str:
    return hashlib.sha256((password + SALT).encode('utf-8')).hexdigest()

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    if IS_POSTGRES:
        # PostgreSQL Schema
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                first_name VARCHAR(255) NOT NULL
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS conversations (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                title VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS messages (
                id SERIAL PRIMARY KEY,
                conversation_id INTEGER NOT NULL,
                role VARCHAR(50) NOT NULL,
                content TEXT NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                engine VARCHAR(100),
                emotion VARCHAR(100),
                FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS case_summaries (
                user_id INTEGER PRIMARY KEY,
                summary TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS journals (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                title VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS voice_notes (
                id SERIAL PRIMARY KEY,
                filename VARCHAR(255) UNIQUE NOT NULL,
                data BYTEA NOT NULL
            )
        ''')
    else:
        # SQLite Schema
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                first_name TEXT NOT NULL
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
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
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS case_summaries (
                user_id INTEGER PRIMARY KEY,
                summary TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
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
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS voice_notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT UNIQUE NOT NULL,
                data BLOB NOT NULL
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
        if IS_POSTGRES:
            cursor.execute(
                'INSERT INTO users (username, password_hash, first_name) VALUES (%s, %s, %s) RETURNING id',
                (username.strip().lower(), password_hash, first_name.strip())
            )
            user_id = cursor.fetchone()['id']
        else:
            cursor.execute(
                'INSERT INTO users (username, password_hash, first_name) VALUES (?, ?, ?)',
                (username.strip().lower(), password_hash, first_name.strip())
            )
            user_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return user_id
    except INTEGRITY_ERRORS:
        conn.close()
        return None

def authenticate_user(username, password):
    conn = get_db_connection()
    cursor = conn.cursor()
    password_hash = hash_password(password)
    if IS_POSTGRES:
        cursor.execute(
            'SELECT id, username, first_name FROM users WHERE username = %s AND password_hash = %s',
            (username.strip().lower(), password_hash)
        )
    else:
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
    if IS_POSTGRES:
        cursor.execute(
            'INSERT INTO conversations (user_id, title) VALUES (%s, %s) RETURNING id',
            (user_id, title)
        )
        conv_id = cursor.fetchone()['id']
    else:
        cursor.execute(
            'INSERT INTO conversations (user_id, title) VALUES (?, ?)',
            (user_id, title)
        )
        conv_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return conv_id

def get_conversations(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    if IS_POSTGRES:
        cursor.execute(
            'SELECT id, title, created_at FROM conversations WHERE user_id = %s ORDER BY created_at DESC',
            (user_id,)
        )
    else:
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
    if IS_POSTGRES:
        cursor.execute(
            'SELECT role, content, timestamp, engine, emotion FROM messages WHERE conversation_id = %s ORDER BY timestamp ASC',
            (conversation_id,)
        )
    else:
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
    if IS_POSTGRES:
        cursor.execute(
            'INSERT INTO messages (conversation_id, role, content, engine, emotion) VALUES (%s, %s, %s, %s, %s)',
            (conversation_id, role, content, engine, emotion)
        )
    else:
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
    if IS_POSTGRES:
        cursor.execute('SELECT summary FROM case_summaries WHERE user_id = %s', (user_id,))
    else:
        cursor.execute('SELECT summary FROM case_summaries WHERE user_id = ?', (user_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return row['summary']
    return ""

def save_case_summary(user_id, summary):
    conn = get_db_connection()
    cursor = conn.cursor()
    if IS_POSTGRES:
        cursor.execute(
            '''
            INSERT INTO case_summaries (user_id, summary) VALUES (%s, %s)
            ON CONFLICT (user_id) DO UPDATE SET summary = EXCLUDED.summary
            ''',
            (user_id, summary)
        )
    else:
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
        if IS_POSTGRES:
            cursor.execute(
                'UPDATE journals SET title = %s, content = %s WHERE id = %s AND user_id = %s',
                (title, content, journal_id, user_id)
            )
        else:
            cursor.execute(
                'UPDATE journals SET title = ?, content = ? WHERE id = ? AND user_id = ?',
                (title, content, journal_id, user_id)
            )
        conn.commit()
        conn.close()
        return journal_id
    else:
        if IS_POSTGRES:
            cursor.execute(
                'INSERT INTO journals (user_id, title, content) VALUES (%s, %s, %s) RETURNING id',
                (user_id, title, content)
            )
            new_id = cursor.fetchone()['id']
        else:
            cursor.execute(
                'INSERT INTO journals (user_id, title, content) VALUES (?, ?, ?)',
                (user_id, title, content)
            )
            new_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return new_id

def get_journals(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    if IS_POSTGRES:
        cursor.execute(
            'SELECT id, title, content, created_at FROM journals WHERE user_id = %s ORDER BY created_at DESC',
            (user_id,)
        )
    else:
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
    if IS_POSTGRES:
        cursor.execute('DELETE FROM journals WHERE id = %s AND user_id = %s', (journal_id, user_id))
    else:
        cursor.execute('DELETE FROM journals WHERE id = ? AND user_id = ?', (journal_id, user_id))
    conn.commit()
    conn.close()

# --- Voice Note Database Persistence Helpers ---

def save_voice_note(filename, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        if IS_POSTGRES:
            cursor.execute(
                'INSERT INTO voice_notes (filename, data) VALUES (%s, %s) ON CONFLICT (filename) DO NOTHING',
                (filename, psycopg2.Binary(data))
            )
        else:
            cursor.execute(
                'INSERT OR IGNORE INTO voice_notes (filename, data) VALUES (?, ?)',
                (filename, sqlite3.Binary(data))
            )
        conn.commit()
    except Exception as e:
        print(f"Error saving voice note to DB: {e}")
    finally:
        conn.close()

def get_voice_note(filename):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        if IS_POSTGRES:
            cursor.execute('SELECT data FROM voice_notes WHERE filename = %s', (filename,))
        else:
            cursor.execute('SELECT data FROM voice_notes WHERE filename = ?', (filename,))
        row = cursor.fetchone()
        if row:
            return bytes(row['data'])
    except Exception as e:
        print(f"Error reading voice note from DB: {e}")
    finally:
        conn.close()
    return None

# Auto-initialize database on file import
init_db()
