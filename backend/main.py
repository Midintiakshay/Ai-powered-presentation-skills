"""
FastAPI main application entry point.

Run with:
    uvicorn main:app --reload --port 8000
"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession

from core.config import settings
from core.database import create_tables, get_db
from core.seeder import seed_db
from routers import auth, sessions, analysis, progress, gamification
from websocket.feedback_ws import feedback_ws_handler

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ── Lifespan (startup / shutdown) ─────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 PresentationCoach API starting up…")
    await create_tables()
    await seed_db()
    yield
    logger.info("🛑 PresentationCoach API shutting down.")


# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="PresentationCoach API",
    description=(
        "AI-powered presentation skills coaching system for school children. "
        "Provides real-time multimodal analysis (CV + speech), personalized feedback, "
        "progress tracking, and gamification."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(sessions.router)
app.include_router(analysis.router)
app.include_router(progress.router)
app.include_router(gamification.router)


# ── WebSocket ─────────────────────────────────────────────────────────────────
@app.websocket("/ws/session/{session_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    session_id: str,
    db: AsyncSession = Depends(get_db),
):
    await feedback_ws_handler(websocket, session_id, db)


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok", "service": settings.APP_NAME}
