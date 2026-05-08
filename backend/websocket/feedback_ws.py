"""
WebSocket handler for real-time AI coaching feedback.

Endpoint: ws://<host>/ws/session/{session_id}

Client sends JSON frames:
  { "frame_b64": "...", "audio_b64": "..." }

Server responds with JSON:
  { "confidence_score": 0.72, "feedback": [...], "scores": {...} }
"""
import json
import logging

from fastapi import WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession

from ai.cv_module import analyze_frame
from ai.speech_module import analyze_audio
from ai.fusion import fuse
from ai.feedback_engine import generate_feedback
from models.models import Session as DBSession, SessionMetric
from datetime import datetime

logger = logging.getLogger(__name__)


async def feedback_ws_handler(websocket: WebSocket, session_id: str, db: AsyncSession):
    """
    Handles one WebSocket connection for an active coaching session.
    Reads frames, runs AI pipeline, streams results back.
    """
    await websocket.accept()
    logger.info(f"WS connected: session={session_id}")

    try:
        while True:
            raw = await websocket.receive_text()
            data = json.loads(raw)

            frame_b64 = data.get("frame_b64")
            audio_b64 = data.get("audio_b64")

            # Run AI pipeline
            cv_scores = analyze_frame(frame_b64)
            speech_scores = analyze_audio(audio_b64)
            confidence = fuse(cv_scores, speech_scores)
            feedback = generate_feedback(cv_scores, speech_scores, confidence)

            # Persist metric snapshot (non-blocking; fire-and-forget pattern)
            metric = SessionMetric(
                session_id=session_id,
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

            # Send response
            response = {
                "confidence_score": confidence,
                "feedback": feedback,
                "scores": {
                    **cv_scores,
                    "pitch_score": speech_scores["pitch_score"],
                    "pace_wpm": speech_scores["pace_wpm"],
                    "fluency_score": speech_scores["fluency_score"],
                    "filler_count": speech_scores["filler_count"],
                },
            }
            await websocket.send_text(json.dumps(response))

    except WebSocketDisconnect:
        logger.info(f"WS disconnected: session={session_id}")
    except Exception as e:
        logger.error(f"WS error (session={session_id}): {e}")
        try:
            await websocket.send_text(json.dumps({"error": str(e)}))
        except Exception:
            pass
