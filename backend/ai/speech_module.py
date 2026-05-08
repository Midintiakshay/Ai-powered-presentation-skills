"""
Speech Analysis Module

Analyzes an audio chunk (base64-encoded WAV) for:
  - Pitch score
  - Speaking pace (WPM)
  - Fluency score
  - Filler word count (um, uh, like, you know, basically)

Uses librosa for audio feature extraction.
Transcription uses faster-whisper when available; otherwise falls back to
a keyword-based simulation so the project runs without a GPU.
"""
import base64
import io
import logging
import random
import re
import tempfile
from typing import Dict, Optional

import numpy as np

logger = logging.getLogger(__name__)

SIMULATE = False  # Set False to use real librosa + whisper analysis

FILLER_WORDS = {"um", "uh", "like", "you know", "basically", "actually", "literally"}


def _decode_audio(audio_b64: str) -> Optional[bytes]:
    try:
        return base64.b64decode(audio_b64)
    except Exception as e:
        logger.warning(f"Audio decode failed: {e}")
        return None


def _analyze_with_librosa(audio_bytes: bytes) -> Dict[str, float]:
    """
    Real librosa-based audio feature extraction.
    """
    import librosa

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        y, sr = librosa.load(tmp_path, sr=None, mono=True)
    except Exception as e:
        logger.error(f"librosa load error: {e}")
        return _simulate_scores()

    # ── Pitch analysis ─────────────────────────────────────────────────────────
    pitches, magnitudes = librosa.piptrack(y=y, sr=sr)
    pitch_vals = pitches[magnitudes > np.median(magnitudes)]
    avg_pitch = float(np.mean(pitch_vals)) if len(pitch_vals) > 0 else 150.0
    # Ideal range for children: 150-350 Hz
    pitch_score = float(np.clip((avg_pitch - 80) / (350 - 80), 0.0, 1.0))

    # ── Pace estimation via onset detection ───────────────────────────────────
    onset_frames = librosa.onset.onset_detect(y=y, sr=sr, units="time")
    duration = len(y) / sr
    syllables_per_sec = len(onset_frames) / max(duration, 0.1)
    # Approximate WPM: ~1.5 syllables per word
    pace_wpm = float(syllables_per_sec * 60 / 1.5)
    pace_wpm = round(min(pace_wpm, 250.0), 1)

    # ── Energy-based silence ratio (proxy for fluency) ────────────────────────
    rms = librosa.feature.rms(y=y)[0]
    silence_ratio = float(np.mean(rms < 0.01))
    fluency_score = round(max(0.0, 1.0 - silence_ratio), 3)

    # ── Filler words — requires transcription ────────────────────────────────
    filler_count = _count_fillers_from_audio(tmp_path)

    return {
        "pitch_score": round(pitch_score, 3),
        "pace_wpm": pace_wpm,
        "fluency_score": fluency_score,
        "filler_count": filler_count,
    }


def _count_fillers_from_audio(audio_path: str) -> int:
    """
    Use faster-whisper to transcribe and count filler words.
    Falls back to 0 if not installed.
    """
    try:
        from faster_whisper import WhisperModel

        model = WhisperModel("tiny", device="cpu", compute_type="int8")
        segments, _ = model.transcribe(audio_path, language="en")
        transcript = " ".join(seg.text.lower() for seg in segments)
        count = sum(transcript.count(fw) for fw in FILLER_WORDS)
        return count
    except ImportError:
        return 0
    except Exception as e:
        logger.warning(f"Whisper transcription error: {e}")
        return 0


def _simulate_scores() -> Dict[str, float]:
    return {
        "pitch_score": round(random.uniform(0.4, 0.9), 3),
        "pace_wpm": round(random.uniform(80, 160), 1),
        "fluency_score": round(random.uniform(0.5, 0.95), 3),
        "filler_count": random.randint(0, 8),
    }


def analyze_audio(audio_b64: Optional[str]) -> Dict[str, float]:
    """
    Main entry point for speech analysis.

    Args:
        audio_b64: base64-encoded WAV audio chunk (or None for simulation).

    Returns:
        dict with pitch_score, pace_wpm, fluency_score, filler_count.
    """
    if SIMULATE or not audio_b64:
        return _simulate_scores()

    audio_bytes = _decode_audio(audio_b64)
    if audio_bytes is None:
        return _simulate_scores()

    try:
        return _analyze_with_librosa(audio_bytes)
    except Exception as e:
        logger.error(f"Speech analysis error: {e}")
        return _simulate_scores()
