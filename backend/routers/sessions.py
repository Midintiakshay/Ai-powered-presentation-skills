"""
Sessions Router — Create, List, Get, End sessions.
"""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from core.database import get_db
from models.models import Session
from schemas.schemas import SessionCreate, SessionOut

router = APIRouter(prefix="/sessions", tags=["Sessions"])


def _fmt(dt) -> str:
    return dt.isoformat() if dt else None


@router.post("", response_model=SessionOut, status_code=201)
async def create_session(
    payload: SessionCreate,
    user_id: str,            # passed as query param for simplicity (see main.py)
    db: AsyncSession = Depends(get_db),
):
    session = Session(user_id=user_id, title=payload.title, status="active")
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return _to_out(session)


@router.get("", response_model=list[SessionOut])
async def list_sessions(user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Session).where(Session.user_id == user_id).order_by(Session.started_at.desc())
    )
    return [_to_out(s) for s in result.scalars().all()]


@router.get("/{session_id}", response_model=SessionOut)
async def get_session(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    return _to_out(session)


@router.post("/{session_id}/end", response_model=SessionOut)
async def end_session(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")

    session.status = "completed"
    session.ended_at = datetime.utcnow()
    if session.started_at:
        session.duration_seconds = int(
            (session.ended_at - session.started_at).total_seconds()
        )
    await db.commit()
    await db.refresh(session)
    return _to_out(session)


def _to_out(s: Session) -> SessionOut:
    return SessionOut(
        id=str(s.id),
        user_id=str(s.user_id),
        title=s.title,
        status=s.status,
        duration_seconds=s.duration_seconds or 0,
        started_at=_fmt(s.started_at),
        ended_at=_fmt(s.ended_at),
    )
