# 🎯 PresentationCoach — AI-Powered Presentation Skills System for School Children

## Overview

PresentationCoach is a multimodal AI coaching platform that helps school children improve public speaking skills using real-time video, audio, posture, gesture, and speech analysis.

---

## ✨ Features

| Module | What it does |
|--------|-------------|
| 🤖 **AI Avatar Coach** | Animated emoji coach reacts live to your performance score |
| 👁️ **Computer Vision** | MediaPipe analysis of posture, eye contact, gestures, expressions |
| 🎤 **Speech Analysis** | librosa MFCC + Whisper for pitch, pace, fluency, filler words |
| 📊 **Dashboards** | Student progress charts + Teacher class overview |
| 🏆 **Gamification** | XP, levels, badges (Eye Contact Hero, Confident Speaker…), streaks |
| 🔒 **Privacy** | No raw video stored; only skill scores saved; consent required |

---

## 🗂️ Project Structure

```
Presentation_Skill/
├── backend/           # FastAPI + AI modules
│   ├── main.py
│   ├── ai/            # cv_module, speech_module, fusion, feedback_engine
│   ├── routers/       # auth, sessions, analysis, progress, gamification
│   ├── models/        # SQLAlchemy ORM
│   ├── schemas/       # Pydantic schemas
│   ├── websocket/     # Real-time feedback WS handler
│   └── core/          # config, security, database
├── frontend/          # React 18 app
│   └── src/
│       ├── pages/     # Landing, Login, Register, CoachingSession, Dashboards, Achievements
│       ├── components/# Avatar, FeedbackPanel, ScoreBar, Navbar
│       ├── context/   # AuthContext (in-memory JWT)
│       └── api/       # Axios client
├── database/
│   ├── schema.sql     # PostgreSQL DDL
│   └── seed.sql       # Sample users, sessions, scores
└── docker-compose.yml
```

---

## ⚙️ Quick Start (Local, No Docker)

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

### 1. Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt

# Copy and fill in .env
copy .env.example .env

# Create DB (after PostgreSQL is running)
psql -U postgres -c "CREATE DATABASE presentation_coach;"
psql -U postgres presentation_coach < ..\database\schema.sql
psql -U postgres presentation_coach < ..\database\seed.sql

uvicorn main:app --reload --port 8000
```

Swagger UI available at: `http://localhost:8000/docs`

### 2. Frontend

```powershell
cd frontend
npm install
npm start
```

App available at: `http://localhost:3000`

---

## 🐳 Docker (One-Command)

```powershell
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- Swagger: `http://localhost:8000/docs`

---

## 🧪 Demo Accounts

| Email | Password | Role |
|-------|----------|------|
| `alice@student.edu` | `Password123!` | Student |
| `bob@student.edu` | `Password123!` | Student |
| `teacher@school.edu` | `Password123!` | Teacher |

---

## 🔬 AI Pipeline

```
Webcam Frame (JPEG)  ──►  cv_module.py   ──┐
                                            ├─► fusion.py ──► confidence_score
Audio Chunk (WAV)    ──►  speech_module.py ─┘
                                            └──► feedback_engine.py ──► coaching tips
```

**AI Models Used:**
- MediaPipe Holistic — posture, eye contact, gestures, expressions
- librosa MFCC — audio feature extraction (pitch, pace, fluency)
- Whisper (tiny) — filler word transcription

Set `SIMULATE = True` in `ai/cv_module.py` or `ai/speech_module.py` to run without camera/GPU.

---

## 🔐 Privacy & Ethics

- ✅ No raw video or audio is ever stored
- ✅ Only derived skill scores are persisted
- ✅ Fernet field encryption available
- ✅ Mandatory consent checkbox on registration
- ✅ Child-friendly AI feedback (encouraging, never harsh)
- ✅ JWT stored in memory only (no localStorage)

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11, FastAPI, SQLAlchemy (async) |
| AI/CV | MediaPipe, OpenCV |
| AI/Speech | librosa, Whisper (optional) |
| Database | PostgreSQL |
| Frontend | React 18, Recharts, React Router 6 |
| Styling | Vanilla CSS (dark glass-morphism) |
| Deploy | Docker, nginx |

---

## 📄 License

MIT — For educational and research use. © 2026 PresentationCoach
