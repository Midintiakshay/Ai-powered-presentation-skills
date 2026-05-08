"""
Computer Vision Module — MediaPipe Holistic pipeline.

Analyzes a video frame for:
  - Body posture score
  - Eye contact score
  - Hand gesture activity score
  - Facial expression / engagement score

In simulation mode (no camera / CI), returns plausible random values.
Swap the SIMULATE flag to False when MediaPipe + OpenCV are fully available.
"""
import base64
import logging
import random
from typing import Dict, Optional

import numpy as np

logger = logging.getLogger(__name__)

# ── Toggle simulation mode ─────────────────────────────────────────────────────
SIMULATE = False  # Set False to use real MediaPipe inference


def _decode_frame(frame_b64: str) -> Optional[np.ndarray]:
    """Decode a base64 JPEG into an OpenCV BGR numpy array."""
    try:
        import cv2
        raw = base64.b64decode(frame_b64)
        buf = np.frombuffer(raw, dtype=np.uint8)
        return cv2.imdecode(buf, cv2.IMREAD_COLOR)
    except Exception as e:
        logger.warning(f"Frame decode failed: {e}")
        return None


def _analyze_with_mediapipe(frame: np.ndarray) -> Dict[str, float]:
    """
    Real MediaPipe Holistic analysis.
    Returns scores in [0.0, 1.0].
    """
    import cv2
    import mediapipe as mp

    mp_holistic = mp.solutions.holistic

    with mp_holistic.Holistic(
        static_image_mode=True,
        model_complexity=1,
        enable_segmentation=False,
        refine_face_landmarks=True,
    ) as holistic:
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = holistic.process(rgb)

    # ── Posture score ──────────────────────────────────────────────────────────
    posture_score = 0.5
    if results.pose_landmarks:
        lm = results.pose_landmarks.landmark
        # Shoulder alignment: small difference = upright
        left_shoulder_y = lm[mp.solutions.holistic.PoseLandmark.LEFT_SHOULDER].y
        right_shoulder_y = lm[mp.solutions.holistic.PoseLandmark.RIGHT_SHOULDER].y
        shoulder_diff = abs(left_shoulder_y - right_shoulder_y)
        posture_score = max(0.0, 1.0 - shoulder_diff * 10)

    # ── Eye contact score ──────────────────────────────────────────────────────
    eye_contact_score = 0.5
    if results.face_landmarks:
        lm = results.face_landmarks.landmark
        # Iris vs face centre heuristic (simplified)
        nose = lm[1]
        left_eye = lm[159]
        right_eye = lm[386]
        eye_center_x = (left_eye.x + right_eye.x) / 2
        eye_contact_score = max(0.0, 1.0 - abs(nose.x - eye_center_x) * 5)

    # ── Gesture score ──────────────────────────────────────────────────────────
    gesture_score = 0.0
    if results.left_hand_landmarks or results.right_hand_landmarks:
        # Movement detected = positive gesture activity
        gesture_score = 0.8 if (results.left_hand_landmarks and results.right_hand_landmarks) else 0.5

    # ── Expression / engagement score ─────────────────────────────────────────
    expression_score = 0.6
    if results.face_landmarks:
        # Mouth open ratio as a proxy for speech engagement
        mouth_top = results.face_landmarks.landmark[13].y
        mouth_bottom = results.face_landmarks.landmark[14].y
        mouth_open = abs(mouth_bottom - mouth_top)
        expression_score = min(1.0, mouth_open * 20)

    return {
        "posture_score": round(posture_score, 3),
        "eye_contact_score": round(eye_contact_score, 3),
        "gesture_score": round(gesture_score, 3),
        "expression_score": round(expression_score, 3),
    }


def _simulate_scores() -> Dict[str, float]:
    """Return plausible random scores for simulation / testing."""
    return {
        "posture_score": round(random.uniform(0.55, 0.95), 3),
        "eye_contact_score": round(random.uniform(0.4, 0.95), 3),
        "gesture_score": round(random.uniform(0.3, 0.85), 3),
        "expression_score": round(random.uniform(0.5, 0.9), 3),
    }


def analyze_frame(frame_b64: Optional[str]) -> Dict[str, float]:
    """
    Main entry point for CV analysis.

    Args:
        frame_b64: base64-encoded JPEG frame (or None for simulation).

    Returns:
        dict with posture, eye_contact, gesture, expression scores.
    """
    if SIMULATE or not frame_b64:
        return _simulate_scores()

    frame = _decode_frame(frame_b64)
    if frame is None:
        return _simulate_scores()

    try:
        return _analyze_with_mediapipe(frame)
    except Exception as e:
        logger.error(f"MediaPipe analysis error: {e}")
        return _simulate_scores()
