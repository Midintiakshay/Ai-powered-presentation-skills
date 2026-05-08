"""
SQLAlchemy ORM models — users, sessions, metrics, achievements.
SQLite-compatible (uses String for UUID, String for Enum).
"""
import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean, Column, DateTime, Float, ForeignKey,
    Integer, String, Text
)
from sqlalchemy.orm import relationship

from core.database import Base


def gen_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(200))
    role = Column(String(20), default="student")   # student | teacher | parent
    grade = Column(String(20))
    avatar_color = Column(String(20), default="#6C63FF")
    consent_given = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    sessions     = relationship("Session", back_populates="user", cascade="all, delete-orphan")
    achievements = relationship("UserAchievement", back_populates="user", cascade="all, delete-orphan")
    streak       = relationship("Streak", back_populates="user", uselist=False, cascade="all, delete-orphan")


class Session(Base):
    __tablename__ = "sessions"

    id               = Column(String(36), primary_key=True, default=gen_uuid)
    user_id          = Column(String(36), ForeignKey("users.id"), nullable=False)
    title            = Column(String(200), default="Untitled Session")
    duration_seconds = Column(Integer, default=0)
    status           = Column(String(20), default="active")   # active | completed | aborted
    started_at       = Column(DateTime, default=datetime.utcnow)
    ended_at         = Column(DateTime, nullable=True)

    user    = relationship("User", back_populates="sessions")
    metrics = relationship("SessionMetric", back_populates="session", cascade="all, delete-orphan")


class SessionMetric(Base):
    """Per-session aggregated AI analysis scores (no raw video stored)."""
    __tablename__ = "session_metrics"

    id                = Column(Integer, primary_key=True, autoincrement=True)
    session_id        = Column(String(36), ForeignKey("sessions.id"), nullable=False)

    posture_score     = Column(Float, default=0.0)
    eye_contact_score = Column(Float, default=0.0)
    gesture_score     = Column(Float, default=0.0)
    expression_score  = Column(Float, default=0.0)

    pitch_score       = Column(Float, default=0.0)
    pace_wpm          = Column(Float, default=0.0)
    fluency_score     = Column(Float, default=0.0)
    filler_count      = Column(Integer, default=0)

    confidence_score  = Column(Float, default=0.0)
    feedback_text     = Column(Text, default="")
    recorded_at       = Column(DateTime, default=datetime.utcnow)

    session = relationship("Session", back_populates="metrics")


class Achievement(Base):
    """Master list of available badges."""
    __tablename__ = "achievements"

    id          = Column(Integer, primary_key=True, autoincrement=True)
    key         = Column(String(100), unique=True, nullable=False)
    name        = Column(String(200), nullable=False)
    description = Column(Text)
    icon        = Column(String(100), default="🏆")
    xp_reward   = Column(Integer, default=50)

    user_achievements = relationship("UserAchievement", back_populates="achievement")


class UserAchievement(Base):
    __tablename__ = "user_achievements"

    id             = Column(Integer, primary_key=True, autoincrement=True)
    user_id        = Column(String(36), ForeignKey("users.id"), nullable=False)
    achievement_id = Column(Integer, ForeignKey("achievements.id"), nullable=False)
    earned_at      = Column(DateTime, default=datetime.utcnow)

    user        = relationship("User", back_populates="achievements")
    achievement = relationship("Achievement", back_populates="user_achievements")


class Streak(Base):
    __tablename__ = "streaks"

    id                = Column(Integer, primary_key=True, autoincrement=True)
    user_id           = Column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    current_streak    = Column(Integer, default=0)
    longest_streak    = Column(Integer, default=0)
    total_xp          = Column(Integer, default=0)
    level             = Column(Integer, default=1)
    last_session_date = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="streak")
