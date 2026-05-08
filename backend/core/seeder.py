"""
Startup seeder — inserts default achievements and demo users if DB is empty.
Called from main.py after create_tables().
"""
import logging
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import AsyncSessionLocal
from core.security import hash_password
from models.models import Achievement, User, Streak

logger = logging.getLogger(__name__)

ACHIEVEMENTS = [
    {"key": "eye_contact_hero",  "name": "Eye Contact Hero",  "description": "Maintained eye contact ≥85% in a session", "icon": "👁️", "xp_reward": 75},
    {"key": "confident_speaker", "name": "Confident Speaker", "description": "Achieved overall confidence score ≥80%",  "icon": "🌟", "xp_reward": 100},
    {"key": "zero_filler",       "name": "Zero Filler Words", "description": "Completed a session with no filler words", "icon": "🤫", "xp_reward": 80},
    {"key": "week_streak",       "name": "7-Day Streak",      "description": "Practiced 7 consecutive days",            "icon": "🔥", "xp_reward": 150},
    {"key": "posture_pro",       "name": "Posture Pro",       "description": "Maintained excellent posture ≥85%",       "icon": "🏋️", "xp_reward": 75},
    {"key": "first_session",     "name": "First Step",        "description": "Completed your very first session",       "icon": "🚀", "xp_reward": 50},
    {"key": "fluency_master",    "name": "Fluency Master",    "description": "Achieved fluency score above 90%",        "icon": "🎤", "xp_reward": 90},
]

DEMO_USERS = [
    {"email": "teacher@school.edu", "username": "ms_johnson", "password": "Password123!",
     "full_name": "Ms. Johnson", "role": "teacher", "grade": None},
    {"email": "alice@student.edu",  "username": "alice_star",  "password": "Password123!",
     "full_name": "Alice Green",  "role": "student", "grade": "Grade 5"},
    {"email": "bob@student.edu",    "username": "bob_brave",   "password": "Password123!",
     "full_name": "Bob Smith",    "role": "student", "grade": "Grade 6"},
]


async def seed_db():
    async with AsyncSessionLocal() as db:
        # Achievements
        for ach in ACHIEVEMENTS:
            exists = (await db.execute(select(Achievement).where(Achievement.key == ach["key"]))).scalar_one_or_none()
            if not exists:
                db.add(Achievement(**ach))

        # Demo users
        for u in DEMO_USERS:
            exists = (await db.execute(select(User).where(User.email == u["email"]))).scalar_one_or_none()
            if not exists:
                user = User(
                    email=u["email"], username=u["username"],
                    hashed_password=hash_password(u["password"]),
                    full_name=u["full_name"], role=u["role"],
                    grade=u.get("grade"), consent_given=True,
                )
                db.add(user)
                await db.flush()
                db.add(Streak(user_id=user.id, total_xp=200 if u["role"]=="student" else 0, level=1))

        await db.commit()
    logger.info("✅ Database seeded with demo data.")
