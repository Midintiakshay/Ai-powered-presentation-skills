"""
Progress Router — aggregated dashboard data for student / teacher.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from core.database import get_db
from models.models import User, Session, SessionMetric
from schemas.schemas import ProgressPoint

router = APIRouter(prefix="/progress", tags=["Progress"])


@router.get("/{user_id}", response_model=list[ProgressPoint])
async def get_progress(user_id: str, db: AsyncSession = Depends(get_db)):
    """Return per-session aggregated scores for a user."""
    result = await db.execute(
        select(Session)
        .options(selectinload(Session.metrics))
        .where(Session.user_id == user_id, Session.status == "completed")
        .order_by(Session.started_at.asc())
    )
    sessions = result.scalars().all()

    points: list[ProgressPoint] = []
    for s in sessions:
        if not s.metrics:
            continue
        # Average metrics across all snapshots in the session
        n = len(s.metrics)
        points.append(
            ProgressPoint(
                session_title=s.title,
                date=s.started_at.strftime("%Y-%m-%d") if s.started_at else "",
                confidence_score=round(sum(m.confidence_score for m in s.metrics) / n, 3),
                eye_contact_score=round(sum(m.eye_contact_score for m in s.metrics) / n, 3),
                fluency_score=round(sum(m.fluency_score for m in s.metrics) / n, 3),
                posture_score=round(sum(m.posture_score for m in s.metrics) / n, 3),
                filler_count=int(sum(m.filler_count for m in s.metrics) / n),
            )
        )
    return points


@router.get("/teacher/{teacher_id}/class", response_model=list[dict])
async def get_class_overview(teacher_id: str, db: AsyncSession = Depends(get_db)):
    """
    Teacher view: return all students with their average confidence score.
    (In a real system, teacher–student associations would be in a class table.)
    """
    result = await db.execute(
        select(User)
        .options(selectinload(User.sessions).selectinload(Session.metrics))
        .where(User.role == "student")
    )
    students = result.scalars().all()

    overview = []
    for student in students:
        all_metrics = [m for s in student.sessions for m in s.metrics]
        avg_confidence = (
            round(sum(m.confidence_score for m in all_metrics) / len(all_metrics), 3)
            if all_metrics
            else 0.0
        )
        overview.append(
            {
                "user_id": str(student.id),
                "username": student.username,
                "full_name": student.full_name or student.username,
                "grade": student.grade or "-",
                "total_sessions": len(student.sessions),
                "avg_confidence": avg_confidence,
            }
        )
    return overview
