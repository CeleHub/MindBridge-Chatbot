# MindBridge Deployment & Database Configuration Guide

This guide provides a comprehensive step-by-step procedure to host the MindBridge application with the following cloud services:
1. **Database**: Supabase (PostgreSQL)
2. **Backend**: Render (FastAPI)
3. **Frontend**: Vercel (React + Vite)

---

## 1. Supabase Database Setup

Since database schemas are automatically initialized when the FastAPI backend connects, no manual SQL scripts are required. The server will execute table initializations automatically.

### Step-by-Step:
1. Go to [Supabase](https://supabase.com) and log in.
2. Click **New Project** and select your organization.
3. Fill in the project details:
   - **Name**: `mindbridge-db` (or any name)
   - **Database Password**: Set a strong password (write this down).
   - **Region**: Select a region close to your Render deployment (e.g., `US East` or `Europe West`).
4. Click **Create new project** and wait a few minutes for the database to provision.
5. Once provisioned, navigate to **Project Settings** (gear icon) -> **Database**.
6. Scroll down to the **Connection string** section:
   - Select **URI**.
   - Select **Transaction Pooler** (recommended for serverless/hosted apps, port `6543`).
   - Copy the connection string. It will look like this:
     ```text
     postgresql://postgres.[YOUR-PROJECT-ID]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?sslmode=require
     ```
   - **Important**: Replace `[YOUR-PASSWORD]` with the database password you chose in Step 3.

---

## 2. Local Environment Migration (Localhost to Supabase)

To verify the migration and run your local environment directly against the cloud database:

1. Locate your backend configuration file at `Backend/.env`.
2. Update or add the `DATABASE_URL` environment variable:
   ```env
   DATABASE_URL="postgresql://postgres.[YOUR-PROJECT-ID]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?sslmode=require"
   ```
3. Since we deleted the local SQLite database file (`mindbridge.db`), starting the local server will now auto-create all tables in your Supabase DB.
4. Start your local server:
   ```bash
   cd Backend
   source venv/bin/activate
   uvicorn main:app --port 8000
   ```
5. Check your Supabase Table Editor panel — you will see the `users`, `conversations`, `messages`, `case_summaries`, `journals`, and `voice_notes` tables created automatically.

---

## 3. Backend Deployment on Render

### Step-by-Step:
1. Push your latest code changes (including `Backend/requirements.txt` and backend modules) to your GitHub repository.
2. Sign in to [Render](https://render.com).
3. Click **New +** and select **Web Service**.
4. Connect your GitHub account and select your `AI-Mental-Health-Chatbot` repository.
5. In the Web Service configuration, set the following:
   - **Name**: `mindbridge-backend`
   - **Environment**: `Python`
   - **Region**: Select the same region as your Supabase DB.
   - **Branch**: `main` (or your active branch)
   - **Root Directory**: `Backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Scroll down and click **Advanced** -> **Add Environment Variable**. Add the following:
   - `DATABASE_URL`: Your Supabase connection string (copied in Section 1).
   - `GEMINI_API_KEYS`: Comma-separated Gemini API keys for key rotation.
7. Click **Create Web Service**.
8. Once the build finishes and the service starts, copy your Render Service URL (e.g., `https://mindbridge-backend.onrender.com`).

---

## 4. Frontend Deployment on Vercel

### Step-by-Step:
1. Sign in to [Vercel](https://vercel.com).
2. Click **Add New...** -> **Project**.
3. Import your `AI-Mental-Health-Chatbot` repository.
4. In the Project configuration:
   - **Framework Preset**: `Vite` (Vercel detects this automatically).
   - **Root Directory**: Click *Edit* and select the `Frontend` folder.
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `dist` (default)
5. Expand the **Environment Variables** section and add:
   - **Key**: `VITE_API_URL`
   - **Value**: Your Render Service URL (e.g., `https://mindbridge-backend.onrender.com`).
6. Click **Deploy**.
7. Once deployed, Vercel will provide you with a production URL for your frontend interface.

---

## 5. Uptime Monitoring (Optional - Keep Render Active)

If you are using the **Render Free Tier**, the backend service automatically spin downs and goes to sleep after 15 minutes of inactivity. This causes the first request after a period of dormancy to take 30-50 seconds (cold start).

You can use UptimeRobot to ping the service every 5 minutes and keep it active.

### Step-by-Step:
1. Register for a free account at [UptimeRobot](https://uptimerobot.com).
2. On the main dashboard, click **Add New Monitor**.
3. Configure the monitor details:
   - **Monitor Type**: Select `HTTP(s)`
   - **Friendly Name**: `MindBridge Backend`
   - **URL (or IP)**: Paste your Render service URL with the status endpoint appended:
     ```text
     https://mindbridge-backend.onrender.com/api/status
     ```
     *(Make sure to replace `mindbridge-backend.onrender.com` with your actual Render service URL).*
   - **Monitoring Interval**: Select `Every 5 minutes` (to ensure it stays awake within the 15-minute inactivity window).
4. Select your email under **Alert Contacts** if you want email alerts when the backend goes down.
5. Click **Create Monitor**.

