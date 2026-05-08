-- ============================================================
-- PresentationCoach — PostgreSQL Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- User roles
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('student','teacher','parent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE session_status AS ENUM ('active','completed','aborted');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Users
CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    username        VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name       VARCHAR(200),
    role            user_role DEFAULT 'student',
    grade           VARCHAR(20),
    avatar_color    VARCHAR(20) DEFAULT '#6C63FF',
    consent_given   BOOLEAN DEFAULT FALSE,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- Sessions
CREATE TABLE IF NOT EXISTS sessions (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID REFERENCES users(id) ON DELETE CASCADE,
    title            VARCHAR(200) DEFAULT 'Untitled Session',
    duration_seconds INTEGER DEFAULT 0,
    status           session_status DEFAULT 'active',
    started_at       TIMESTAMP DEFAULT NOW(),
    ended_at         TIMESTAMP
);

-- Session metrics (only derived scores stored, never raw video/audio)
CREATE TABLE IF NOT EXISTS session_metrics (
    id                SERIAL PRIMARY KEY,
    session_id        UUID REFERENCES sessions(id) ON DELETE CASCADE,
    posture_score     FLOAT DEFAULT 0,
    eye_contact_score FLOAT DEFAULT 0,
    gesture_score     FLOAT DEFAULT 0,
    expression_score  FLOAT DEFAULT 0,
    pitch_score       FLOAT DEFAULT 0,
    pace_wpm          FLOAT DEFAULT 0,
    fluency_score     FLOAT DEFAULT 0,
    filler_count      INTEGER DEFAULT 0,
    confidence_score  FLOAT DEFAULT 0,
    feedback_text     TEXT DEFAULT '',
    recorded_at       TIMESTAMP DEFAULT NOW()
);

-- Achievement master list
CREATE TABLE IF NOT EXISTS achievements (
    id          SERIAL PRIMARY KEY,
    key         VARCHAR(100) UNIQUE NOT NULL,
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    icon        VARCHAR(100) DEFAULT '🏆',
    xp_reward   INTEGER DEFAULT 50
);

-- Users' earned achievements
CREATE TABLE IF NOT EXISTS user_achievements (
    id             SERIAL PRIMARY KEY,
    user_id        UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_id INTEGER REFERENCES achievements(id) ON DELETE CASCADE,
    earned_at      TIMESTAMP DEFAULT NOW(),
    UNIQUE (user_id, achievement_id)
);

-- Streak & XP tracking
CREATE TABLE IF NOT EXISTS streaks (
    id                 SERIAL PRIMARY KEY,
    user_id            UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    current_streak     INTEGER DEFAULT 0,
    longest_streak     INTEGER DEFAULT 0,
    total_xp           INTEGER DEFAULT 0,
    level              INTEGER DEFAULT 1,
    last_session_date  TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_metrics_session ON session_metrics(session_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON user_achievements(user_id);
