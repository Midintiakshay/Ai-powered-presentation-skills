"""
Analysis Router — Trigger AI pipeline on a frame + audio chunk.
Stores results in SessionMetric.
"""
import json
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from core.database import get_db
from models.models import Session, SessionMetric
from schemas.schemas import AnalysisRequest, AnalysisResponse
from ai.cv_module import analyze_frame
from ai.speech_module import analyze_audio
from ai.fusion import fuse
from ai.feedback_engine import generate_feedback

router = APIRouter(prefix="/analyze", tags=["Analysis"])


@router.post("", response_model=AnalysisResponse)
async def analyze(payload: AnalysisRequest, db: AsyncSession = Depends(get_db)):
    # Validate session exists
    result = await db.execute(select(Session).where(Session.id == payload.session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    if session.status != "active":
        raise HTTPException(status_code=400, detail="Session is not active.")

    # Run AI pipeline
    cv_scores = analyze_frame(payload.frame_b64)
    speech_scores = analyze_audio(payload.audio_b64)
    confidence = fuse(cv_scores, speech_scores)
    feedback = generate_feedback(cv_scores, speech_scores, confidence)

    # Persist metric (no raw video/audio stored)
    metric = SessionMetric(
        session_id=session.id,
        posture_score=cv_scores["posture_score"],
        eye_contact_score=cv_scores["eye_contact_score"],
        gesture_score=cv_scores["gesture_score"],
        expression_score=cv_scores["expression_score"],
        pitch_score=speech_scores["pitch_score"],
        pace_wpm=speech_scores["pace_wpm"],
        fluency_score=speech_scores["fluency_score"],
        filler_count=speech_scores["filler_count"],
        confidence_score=confidence,
        feedback_text=json.dumps(feedback),
        recorded_at=datetime.utcnow(),
    )
    db.add(metric)
    await db.commit()

    return AnalysisResponse(
        posture_score=cv_scores["posture_score"],
        eye_contact_score=cv_scores["eye_contact_score"],
        gesture_score=cv_scores["gesture_score"],
        expression_score=cv_scores["expression_score"],
        pitch_score=speech_scores["pitch_score"],
        pace_wpm=speech_scores["pace_wpm"],
        fluency_score=speech_scores["fluency_score"],
        filler_count=speech_scores["filler_count"],
        confidence_score=confidence,
        feedback=feedback,
    )
