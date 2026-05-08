"""
Multimodal Fusion Engine

Combines Computer Vision and Speech analysis outputs into a
single confidence score and overall session quality metric.
"""
from typing import Dict

# Weights for each modality (must sum to 1.0)
WEIGHTS = {
    # CV
    "posture_score":     0.15,
    "eye_contact_score": 0.25,
    "gesture_score":     0.10,
    "expression_score":  0.10,
    # Speech
    "pitch_score":       0.10,
    "pace_score":        0.10,
    "fluency_score":     0.15,
    "filler_penalty":    0.05,
}

IDEAL_WPM_LOW = 100
IDEAL_WPM_HIGH = 150


def _pace_to_score(pace_wpm: float) -> float:
    """Convert WPM to a score in [0, 1]. Penalise too fast or too slow."""
    if IDEAL_WPM_LOW <= pace_wpm <= IDEAL_WPM_HIGH:
        return 1.0
    elif pace_wpm < IDEAL_WPM_LOW:
        return max(0.0, pace_wpm / IDEAL_WPM_LOW)
    else:
        return max(0.0, 1.0 - (pace_wpm - IDEAL_WPM_HIGH) / 100)


def _filler_to_score(filler_count: int) -> float:
    """Convert filler count to a score; 0 fillers = 1.0, 10+ = 0.0."""
    return max(0.0, 1.0 - filler_count / 10)


def fuse(cv_scores: Dict[str, float], speech_scores: Dict[str, float]) -> float:
    """
    Weighted fusion of CV + speech scores → confidence score in [0, 1].

    Args:
        cv_scores:     dict from cv_module.analyze_frame()
        speech_scores: dict from speech_module.analyze_audio()

    Returns:
        Overall confidence score (0.0 – 1.0).
    """
    pace_score = _pace_to_score(speech_scores.get("pace_wpm", 120.0))
    filler_score = _filler_to_score(speech_scores.get("filler_count", 0))

    score = (
        cv_scores.get("posture_score", 0.5) * WEIGHTS["posture_score"]
        + cv_scores.get("eye_contact_score", 0.5) * WEIGHTS["eye_contact_score"]
        + cv_scores.get("gesture_score", 0.5) * WEIGHTS["gesture_score"]
        + cv_scores.get("expression_score", 0.5) * WEIGHTS["expression_score"]
        + speech_scores.get("pitch_score", 0.5) * WEIGHTS["pitch_score"]
        + pace_score * WEIGHTS["pace_score"]
        + speech_scores.get("fluency_score", 0.5) * WEIGHTS["fluency_score"]
        + filler_score * WEIGHTS["filler_penalty"]
    )

    return round(min(max(score, 0.0), 1.0), 3)
