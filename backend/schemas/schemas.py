"""
Pydantic schemas for request/response validation.
"""
from typing import Optional
from pydantic import BaseModel, EmailStr, Field
import uuid


# ── Auth ──────────────────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = None
    role: str = "student"           # student | teacher | parent
    grade: Optional[str] = None
    consent_given: bool = False


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    role: str
    username: str


# ── User ──────────────────────────────────────────────────────────────────────
class UserOut(BaseModel):
    id: str
    email: str
    username: str
    full_name: Optional[str]
    role: str
    grade: Optional[str]
    avatar_color: str
    consent_given: bool

    model_config = {"from_attributes": True}


# ── Session ───────────────────────────────────────────────────────────────────
class SessionCreate(BaseModel):
    title: str = "Untitled Session"


class SessionOut(BaseModel):
    id: str
    user_id: str
    title: str
    status: str
    duration_seconds: int
    started_at: str
    ended_at: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Metrics ───────────────────────────────────────────────────────────────────
class MetricOut(BaseModel):
    posture_score: float
    eye_contact_score: float
    gesture_score: float
    expression_score: float
    pitch_score: float
    pace_wpm: float
    fluency_score: float
    filler_count: int
    confidence_score: float
    feedback_text: str
    recorded_at: str

    model_config = {"from_attributes": True}


# ── Analysis request (base64 frame + audio) ───────────────────────────────────
class AnalysisRequest(BaseModel):
    session_id: str
    frame_b64: Optional[str] = None    # base64-encoded JPEG frame
    audio_b64: Optional[str] = None    # base64-encoded WAV chunk


class AnalysisResponse(BaseModel):
    posture_score: float
    eye_contact_score: float
    gesture_score: float
    expression_score: float
    pitch_score: float
    pace_wpm: float
    fluency_score: float
    filler_count: int
    confidence_score: float
    feedback: list[str]


# ── Gamification ──────────────────────────────────────────────────────────────
class AchievementOut(BaseModel):
    key: str
    name: str
    description: str
    icon: str
    xp_reward: int
    earned: bool = False

    model_config = {"from_attributes": True}


class StreakOut(BaseModel):
    current_streak: int
    longest_streak: int
    total_xp: int
    level: int

    model_config = {"from_attributes": True}


# ── Progress ──────────────────────────────────────────────────────────────────
class ProgressPoint(BaseModel):
    session_title: str
    date: str
    confidence_score: float
    eye_contact_score: float
    fluency_score: float
    posture_score: float
    filler_count: int
