# 🚀 Session Autopilot

**Session Autopilot** is an AI-powered focus, execution, and productivity engine built with **React**, **Express**, **Supabase (PostgreSQL)**, and **Google Gemini 2.5 Flash**. It breaks high-level goals into adaptive micro-task sprints, tracks execution in real time, provides live AI distraction interventions, and generates deep retrospectives.

---

## ✨ Key Features

- 🧠 **AI Session Generator**: Powered by Gemini 2.5 Flash to decompose large goals into realistic, timed micro-tasks with energy calibration.
- ⏱️ **Real-Time Focus Engine**: Interactive sprint timer, audio cues, and active task progress indicators.
- 🛡️ **AI Distraction Interventions**: On-demand recovery coach when feeling stuck, distracted, or facing procrastination loops.
- 📊 **Productivity Analytics & Retrospectives**: Detailed focus score analytics, streak tracking, and daily productivity trends.
- ⚡ **Supabase & PostgreSQL**: Resilient cloud database connection with pooling, SSL support, and automatic schema migrations.
- 📁 **Starter Sprint Templates**: Ready-to-use blueprints for Code Sprints, Academic Research, Strategic Writing, and Admin Blitzes.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Canvas Confetti
- **Backend**: Node.js, Express, @google/genai, PostgreSQL (`pg`), Zod validation
- **Database & Cloud**: Supabase PostgreSQL & Supabase JS SDK
- **AI Engine**: Google Gemini 2.5 Flash

---

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/dudilnandhini-netizen/Autoplolit.git
cd Autoplolit
npm run install:all
```

### 2. Environment Configuration

Create a `.env` file in the root directory (refer to `.env.example`):

```env
PORT=5000
NODE_ENV=development

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key

# Supabase Database URL (Postgres Connection String)
DATABASE_URL=postgresql://postgres.xxxx:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres

# Supabase API Credentials
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
```

### 3. Verify Supabase Connection

```bash
npm run test:supabase
```

### 4. Start Development Servers

```bash
npm run dev
```

- **Frontend App**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000](http://localhost:5000)

---

## 📂 Project Structure

```
Autopilot/
├── backend/                # Express API & Gemini integration
│   ├── routes/             # REST endpoints (sessions, analytics, templates)
│   ├── services/           # Gemini AI & analytics services
│   ├── db.js               # PostgreSQL pool & fallback engine
│   ├── supabaseClient.js   # Supabase JS Server Client
│   └── test-supabase.js    # Supabase connection diagnostic tool
├── frontend/               # React + Vite client
│   ├── src/
│   │   ├── components/     # UI components (Header, Timer, Modals, etc.)
│   │   ├── context/        # Session & Theme state providers
│   │   ├── pages/          # Home, Active Session, History, Analytics
│   │   ├── api/            # API client layer
│   │   └── supabase.js     # Supabase Browser Client
├── supabase/
│   └── schema.sql          # Complete Supabase PostgreSQL schema & seed data
├── scripts/
│   └── start-dev.js        # Concurrent full-stack dev launcher
├── .env.example            # Environment variables blueprint
└── package.json            # Root workspaces & scripts
```

---

## 📄 License

MIT License. Built with ❤️ for deep work and high-focus builders.
