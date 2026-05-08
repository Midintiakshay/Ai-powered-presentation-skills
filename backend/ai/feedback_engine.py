"""
Personalized Smart Feedback Engine

Generates child-friendly, encouraging coaching tips based on AI scores.
Tips are rule-based with thresholds; each tip maps to a weak area.
"""
from typing import List, Dict


# Thresholds below which a tip is triggered
THRESHOLDS = {
    "posture_score": 0.6,
    "eye_contact_score": 0.55,
    "gesture_score": 0.4,
    "expression_score": 0.5,
    "pitch_score": 0.5,
    "fluency_score": 0.6,
}

TIPS = {
    "posture_score": [
        "🌟 Stand up straight! Good posture makes you look confident.",
        "💪 Keep your shoulders back and hold your head high!",
        "🎯 Try to stand tall — you've got this!",
    ],
    "eye_contact_score": [
        "👀 Look at your audience! Eye contact shows you're engaged.",
        "🌟 Try to look at the camera more — it helps connect with listeners!",
        "😊 Make eye contact with different people in the room.",
    ],
    "gesture_score": [
        "🙌 Use your hands to express your ideas — gestures make you more interesting!",
        "👐 Natural hand movements help your audience follow along.",
    ],
    "expression_score": [
        "😄 Show some enthusiasm! A smile goes a long way.",
        "🎉 Let your face express your excitement about the topic!",
    ],
    "pitch_score": [
        "🎵 Try varying your tone — a lively voice keeps the audience awake!",
        "📢 Avoid speaking in a monotone; use highs and lows in your voice.",
    ],
    "fluency_score": [
        "⏸️ It's okay to pause! A short pause is better than rushing.",
        "🔄 Practice your speech a few more times to feel more comfortable.",
    ],
    "filler_count": [
        "🤫 Watch out for 'um' and 'uh' — try pausing silently instead.",
        "✨ Reduce filler words: replace 'like' or 'um' with a confident pause.",
    ],
    "pace_high": [
        "🐢 Slow down a little! Your ideas are great — give listeners time to absorb them.",
    ],
    "pace_low": [
        "⚡ Pick up the pace slightly — keep your audience engaged!",
    ],
    "excellent": [
        "🏆 Fantastic job! You're doing amazing — keep it up!",
        "⭐ Brilliant presentation! You're improving every session.",
        "🎊 Excellent work! Your confidence is really showing.",
    ],
}

IDEAL_WPM_LOW = 100
IDEAL_WPM_HIGH = 150


def generate_feedback(
    cv_scores: Dict[str, float],
    speech_scores: Dict[str, float],
    confidence_score: float,
) -> List[str]:
    """
    Generate up to 4 personalised, child-friendly coaching tips.

    Args:
        cv_scores:        posture, eye_contact, gesture, expression (0-1)
        speech_scores:    pitch, pace_wpm, fluency, filler_count
        confidence_score: overall fused score (0-1)

    Returns:
        List of coaching tip strings.
    """
    import random

    tips: List[str] = []

    # If doing great overall, praise first
    if confidence_score >= 0.80:
        tips.append(random.choice(TIPS["excellent"]))
        if confidence_score >= 0.90:
            return tips  # Pure praise for high performers

    # Check each CV dimension
    for key, threshold in {
        "posture_score": THRESHOLDS["posture_score"],
        "eye_contact_score": THRESHOLDS["eye_contact_score"],
        "gesture_score": THRESHOLDS["gesture_score"],
        "expression_score": THRESHOLDS["expression_score"],
    }.items():
        if cv_scores.get(key, 1.0) < threshold:
            tips.append(random.choice(TIPS[key]))
            if len(tips) >= 4:
                return tips

    # Check speech dimensions
    if speech_scores.get("pitch_score", 1.0) < THRESHOLDS["pitch_score"]:
        tips.append(random.choice(TIPS["pitch_score"]))

    if speech_scores.get("fluency_score", 1.0) < THRESHOLDS["fluency_score"]:
        tips.append(random.choice(TIPS["fluency_score"]))

    pace = speech_scores.get("pace_wpm", 120)
    if pace > IDEAL_WPM_HIGH:
        tips.append(random.choice(TIPS["pace_high"]))
    elif pace < IDEAL_WPM_LOW:
        tips.append(random.choice(TIPS["pace_low"]))

    if speech_scores.get("filler_count", 0) >= 3:
        tips.append(random.choice(TIPS["filler_count"]))

    # If no tips generated, give generic encouragement
    if not tips:
        tips.append("👍 Great job! Keep practising to become even more confident.")

    return tips[:4]
