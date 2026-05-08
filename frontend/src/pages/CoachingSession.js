/**
 * CoachingSession — Live camera + WebSocket AI feedback page.
 * Captures webcam frames every 2s, sends to backend WS, displays
 * AI avatar + real-time tips + live score bars.
 */
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createSession, endSession, awardSession } from '../api/client';
import Avatar from '../components/Avatar/Avatar';
import FeedbackPanel from '../components/FeedbackPanel/FeedbackPanel';
import ScoreBar from '../components/Charts/ScoreBar';

const WS_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:8000').replace('http', 'ws');
const FRAME_INTERVAL_MS = 2000;

export default function CoachingSession() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const wsRef = useRef(null);
    const timerRef = useRef(null);

    const [session, setSession] = useState(null);
    const [running, setRunning] = useState(false);
    const [scores, setScores] = useState(null);
    const [tips, setTips] = useState([]);
    const [elapsed, setElapsed] = useState(0);
    const [error, setError] = useState('');

    const confidence = scores?.confidence_score ?? 0.6;

    // ── Start session ─────────────────────────────────────────────
    const startSession = async () => {
        setError('');
        try {
            // Create DB session
            const res = await createSession(user.userId, `Session on ${new Date().toLocaleDateString()}`);
            const sess = res.data;
            setSession(sess);

            // Open webcam
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            videoRef.current.srcObject = stream;

            // Open WebSocket
            const ws = new WebSocket(`${WS_BASE}/ws/session/${sess.id}`);
            wsRef.current = ws;
            ws.onmessage = (evt) => {
                const data = JSON.parse(evt.data);
                if (data.error) return;
                setScores(data.scores ? { ...data.scores, confidence_score: data.confidence_score } : null);
                setTips(data.feedback || []);
            };
            ws.onerror = () => setError('Connection lost. Check your internet.');

            // Frame capture loop
            timerRef.current = setInterval(() => {
                captureAndSend(sess.id);
                setElapsed(p => p + FRAME_INTERVAL_MS / 1000);
            }, FRAME_INTERVAL_MS);

            setRunning(true);
        } catch (err) {
            setError('Could not start session: ' + (err.message || 'Unknown error'));
        }
    };

    // ── Capture frame → base64 ────────────────────────────────────
    const captureAndSend = useCallback((sessionId) => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || !wsRef.current || wsRef.current.readyState !== 1) return;
        const ctx = canvas.getContext('2d');
        canvas.width = 320;
        canvas.height = 240;
        ctx.drawImage(video, 0, 0, 320, 240);
        const frameB64 = canvas.toDataURL('image/jpeg', 0.6).split(',')[1];
        wsRef.current.send(JSON.stringify({ frame_b64: frameB64, audio_b64: null }));
    }, []);

    // ── End session ───────────────────────────────────────────────
    const stopSession = async () => {
        clearInterval(timerRef.current);
        if (wsRef.current) wsRef.current.close();
        // Stop camera tracks
        const stream = videoRef.current?.srcObject;
        stream?.getTracks().forEach(t => t.stop());

        setRunning(false);
        if (session) {
            await endSession(session.id);
            await awardSession(user.userId, session.id);
            navigate('/dashboard');
        }
    };

    // cleanup on unmount
    useEffect(() => () => {
        clearInterval(timerRef.current);
        wsRef.current?.close();
        videoRef.current?.srcObject?.getTracks().forEach(t => t.stop());
    }, []);

    const fmt = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

    return (
        <div className="container" style={{ padding: '32px 24px' }}>
            <h1 style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', fontWeight: 800, marginBottom: 4 }}>
                🎤 AI Coaching Session
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
                Position yourself in front of the camera and start speaking!
            </p>

            {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

                {/* Main — Camera */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div className="card card--flat" style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: '#000', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <video ref={videoRef} autoPlay playsInline muted
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-lg)' }} />
                        <canvas ref={canvasRef} style={{ display: 'none' }} />

                        {/* Overlay timer */}
                        {running && (
                            <div style={{
                                position: 'absolute', top: 14, left: 14,
                                background: 'rgba(0,0,0,.55)', backdropFilter: 'blur(6px)',
                                borderRadius: 'var(--radius-sm)', padding: '4px 14px',
                                fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '1.1rem',
                                color: '#fff', letterSpacing: 2,
                            }}>
                                🔴 {fmt(elapsed)}
                            </div>
                        )}

                        {/* Confidence overlay */}
                        {running && scores && (
                            <div style={{
                                position: 'absolute', bottom: 14, right: 14,
                                background: 'rgba(0,0,0,.55)', backdropFilter: 'blur(6px)',
                                borderRadius: 'var(--radius-sm)', padding: '6px 16px',
                                fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '1rem', color: 'var(--primary-light)',
                            }}>
                                ⭐ {Math.round(confidence * 100)}%
                            </div>
                        )}
                    </div>

                    {/* Score bars */}
                    {scores && (
                        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 4 }}>Live Scores</h3>
                            <ScoreBar label="Eye Contact" value={scores.eye_contact_score || 0} color="#A78BFA" />
                            <ScoreBar label="Posture" value={scores.posture_score || 0} color="#34D399" />
                            <ScoreBar label="Fluency" value={scores.fluency_score || 0} color="#60A5FA" />
                            <ScoreBar label="Gesture" value={scores.gesture_score || 0} color="#F472B6" />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                                <span>🎵 Pitch: {Math.round((scores.pitch_score || 0) * 100)}%</span>
                                <span>⚡ Pace: {Math.round(scores.pace_wpm || 0)} WPM</span>
                                <span>🤫 Fillers: {scores.filler_count || 0}</span>
                            </div>
                        </div>
                    )}

                    {/* Controls */}
                    <div style={{ display: 'flex', gap: 12 }}>
                        {!running ? (
                            <button id="start-coaching-btn" className="btn btn-primary btn-lg w-full" onClick={startSession}>
                                🎤 Start Coaching
                            </button>
                        ) : (
                            <button id="stop-coaching-btn" className="btn btn-ghost btn-lg w-full" onClick={stopSession}
                                style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                                ⏹ End Session & Save
                            </button>
                        )}
                    </div>
                </div>

                {/* Sidebar — Avatar + Feedback */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div className="card text-center">
                        <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 16 }}>🤖 AI Coach</h3>
                        <Avatar score={confidence} />
                    </div>

                    <div className="card">
                        <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 14 }}>💡 Live Tips</h3>
                        <FeedbackPanel tips={tips} />
                    </div>
                </div>
            </div>
        </div>
    );
}
