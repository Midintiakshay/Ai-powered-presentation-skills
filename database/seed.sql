-- ============================================================
-- PresentationCoach — Seed Data
-- Passwords are bcrypt of "Password123!" for easy local testing
-- ============================================================

-- Achievement master list
INSERT INTO achievements (key, name, description, icon, xp_reward) VALUES
  ('eye_contact_hero',   'Eye Contact Hero',     'Maintained eye contact above 85% in a session', '👁️', 75),
  ('confident_speaker',  'Confident Speaker',    'Achieved an overall confidence score ≥ 80%',    '🌟', 100),
  ('zero_filler',        'Zero Filler Words',    'Completed a session with no filler words',       '🤫', 80),
  ('week_streak',        '7-Day Streak',         'Practiced for 7 consecutive days',              '🔥', 150),
  ('posture_pro',        'Posture Pro',          'Maintained excellent posture (≥ 85%) in session','🏋️', 75),
  ('first_session',      'First Step',           'Completed your very first coaching session',    '🚀', 50),
  ('fluency_master',     'Fluency Master',       'Achieved fluency score above 90%',              '🎤', 90)
ON CONFLICT (key) DO NOTHING;

-- Teacher user (password: Password123!)
INSERT INTO users (id, email, username, hashed_password, full_name, role, consent_given) VALUES
  ('00000000-0000-0000-0000-000000000001',
   'teacher@school.edu',
   'ms_johnson',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Lewdyh9VkBkI9VXNW',
   'Ms. Johnson',
   'teacher',
   TRUE)
ON CONFLICT DO NOTHING;

-- Student users
INSERT INTO users (id, email, username, hashed_password, full_name, role, grade, consent_given) VALUES
  ('00000000-0000-0000-0000-000000000002',
   'alice@student.edu', 'alice_star',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Lewdyh9VkBkI9VXNW',
   'Alice Green', 'student', 'Grade 5', TRUE),
  ('00000000-0000-0000-0000-000000000003',
   'bob@student.edu', 'bob_brave',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Lewdyh9VkBkI9VXNW',
   'Bob Smith', 'student', 'Grade 6', TRUE),
  ('00000000-0000-0000-0000-000000000004',
   'carol@student.edu', 'carol_speaks',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Lewdyh9VkBkI9VXNW',
   'Carol Patel', 'student', 'Grade 5', TRUE)
ON CONFLICT DO NOTHING;

-- Streaks for students
INSERT INTO streaks (user_id, current_streak, longest_streak, total_xp, level) VALUES
  ('00000000-0000-0000-0000-000000000002', 5, 8, 850, 3),
  ('00000000-0000-0000-0000-000000000003', 2, 5, 400, 2),
  ('00000000-0000-0000-0000-000000000004', 1, 3, 200, 1)
ON CONFLICT DO NOTHING;

-- Past sessions for Alice
INSERT INTO sessions (id, user_id, title, duration_seconds, status, started_at, ended_at) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002',
   'Session 1 - Introduction', 300, 'completed', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days' + INTERVAL '5 minutes'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002',
   'Session 2 - My Hobby', 360, 'completed', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days' + INTERVAL '6 minutes'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002',
   'Session 3 - Science Topic', 420, 'completed', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days' + INTERVAL '7 minutes'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000002',
   'Session 4 - Book Review', 480, 'completed', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day' + INTERVAL '8 minutes')
ON CONFLICT DO NOTHING;

-- Metrics for Alice's sessions (showing improvement over time)
INSERT INTO session_metrics (session_id, posture_score, eye_contact_score, gesture_score, expression_score, pitch_score, pace_wpm, fluency_score, filler_count, confidence_score, feedback_text) VALUES
  ('10000000-0000-0000-0000-000000000001', 0.55, 0.45, 0.30, 0.50, 0.48, 92, 0.55, 7, 0.49, '["Stand up straight!", "Try to look at the camera more"]'),
  ('10000000-0000-0000-0000-000000000002', 0.65, 0.58, 0.45, 0.60, 0.55, 108, 0.65, 4, 0.62, '["Good progress on posture!", "Watch out for filler words"]'),
  ('10000000-0000-0000-0000-000000000003', 0.72, 0.70, 0.55, 0.68, 0.65, 118, 0.74, 2, 0.72, '["Great eye contact!", "Keep varying your tone"]'),
  ('10000000-0000-0000-0000-000000000004', 0.81, 0.82, 0.68, 0.75, 0.72, 125, 0.83, 1, 0.81, '["Fantastic job! You are doing amazing!"]');

-- Alice's earned badges
INSERT INTO user_achievements (user_id, achievement_id) VALUES
  ('00000000-0000-0000-0000-000000000002', (SELECT id FROM achievements WHERE key='first_session')),
  ('00000000-0000-0000-0000-000000000002', (SELECT id FROM achievements WHERE key='confident_speaker'))
ON CONFLICT DO NOTHING;
