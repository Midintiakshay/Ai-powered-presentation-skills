"""
Gamification Router — XP, levels, badges, streaks, leaderboard.
"""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from core.database import get_db
from models.models import User, Achievement, UserAchievement, Streak, Session, SessionMetric
from schemas.schemas import AchievementOut, StreakOut

router = APIRouter(prefix="/gamification", tags=["Gamification"])

XP_PER_SESSION = 100
XP_PER_LEVEL = 300


def _level_from_xp(xp: int) -> int:
    return max(1, xp // XP_PER_LEVEL + 1)


# ── Badges ────────────────────────────────────────────────────────────────────
@router.get("/badges/{user_id}", response_model=list[AchievementOut])
async def get_badges(user_id: str, db: AsyncSession = Depends(get_db)):
    all_achievements = (await db.execute(select(Achievement))).scalars().all()
    earned_ids = set(
        row[0]
        for row in (
            await db.execute(
                select(UserAchievement.achievement_id).where(UserAchievement.user_id == user_id)
            )
        ).all()
    )
    return [
        AchievementOut(
            key=a.key,
            name=a.name,
            description=a.description or "",
            icon=a.icon,
            xp_reward=a.xp_reward,
            earned=a.id in earned_ids,
        )
        for a in all_achievements
    ]


# ── Streak & XP ───────────────────────────────────────────────────────────────
@router.get("/streak/{user_id}", response_model=StreakOut)
async def get_streak(user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Streak).where(Streak.user_id == user_id))
    streak = result.scalar_one_or_none()
    if not streak:
        raise HTTPException(status_code=404, detail="Streak record not found.")
    return StreakOut(
        current_streak=streak.current_streak,
        longest_streak=streak.longest_streak,
        total_xp=streak.total_xp,
        level=streak.level,
    )


@router.post("/award-session/{user_id}")
async def award_session_xp(user_id: str, session_id: str, db: AsyncSession = Depends(get_db)):
    """
    Called after a session ends to award XP + auto-unlock badges.
    """
    # Load streak
    result = await db.execute(select(Streak).where(Streak.user_id == user_id))
    streak = result.scalar_one_or_none()
    if not streak:
        streak = Streak(user_id=user_id)
        db.add(streak)

    streak.total_xp += XP_PER_SESSION
    streak.level = _level_from_xp(streak.total_xp)

    # Update streak days
    today = datetime.utcnow().date()
    if streak.last_session_date:
        diff = (today - streak.last_session_date.date()).days
        if diff == 1:
            streak.current_streak += 1
        elif diff > 1:
            streak.current_streak = 1
        # diff == 0: same day, no change
    else:
        streak.current_streak = 1
    streak.last_session_date = datetime.utcnow()
    streak.longest_streak = max(streak.longest_streak, streak.current_streak)

    # Auto-unlock badges based on metrics
    await _check_and_award_badges(user_id, session_id, streak, db)

    await db.commit()
    return {"xp_awarded": XP_PER_SESSION, "total_xp": streak.total_xp, "level": streak.level}


async def _check_and_award_badges(user_id, session_id, streak, db):
    """Check thresholds and award badges not yet earned."""
    earned_keys = set(
        row[0]
        for row in (
            await db.execute(
                select(Achievement.key)
                .join(UserAchievement, UserAchievement.achievement_id == Achievement.id)
                .where(UserAchievement.user_id == user_id)
            )
        ).all()
    )

    session_result = await db.execute(
        select(Session).options(selectinload(Session.metrics)).where(Session.id == session_id)
    )
    session = session_result.scalar_one_or_none()
    if not session or not session.metrics:
        return

    latest = session.metrics[-1]
    candidates = []

    if latest.eye_contact_score >= 0.85 and "eye_contact_hero" not in earned_keys:
        candidates.append("eye_contact_hero")
    if latest.confidence_score >= 0.80 and "confident_speaker" not in earned_keys:
        candidates.append("confident_speaker")
    if latest.filler_count == 0 and "zero_filler" not in earned_keys:
        candidates.append("zero_filler")
    if streak.current_streak >= 7 and "week_streak" not in earned_keys:
        candidates.append("week_streak")
    if latest.posture_score >= 0.85 and "posture_pro" not in earned_keys:
        candidates.append("posture_pro")

    for key in candidates:
        ach_result = await db.execute(select(Achievement).where(Achievement.key == key))
        ach = ach_result.scalar_one_or_none()
        if ach:
            db.add(UserAchievement(user_id=user_id, achievement_id=ach.id))
            streak.total_xp += ach.xp_reward


# ── Leaderboard ───────────────────────────────────────────────────────────────
@router.get("/leaderboard", response_model=list[dict])
async def leaderboard(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(User, Streak)
        .join(Streak, Streak.user_id == User.id, isouter=True)
        .where(User.role == "student")
        .order_by(Streak.total_xp.desc())
        .limit(20)
    )
    rows = result.all()
    board = []
    for rank, (user, streak) in enumerate(rows, start=1):
        board.append(
            {
                "rank": rank,
                "username": user.username,
                "level": streak.level if streak else 1,
                "total_xp": streak.total_xp if streak else 0,
                "streak": streak.current_streak if streak else 0,
            }
        )
    return board
