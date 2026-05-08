import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
    { icon: '🤖', title: 'AI Avatar Coach', desc: 'A friendly animated coach gives you real-time encouragement and tips.' },
    { icon: '👁️', title: 'Vision Analysis', desc: 'AI watches your posture, eye contact, gestures, and facial expressions.' },
    { icon: '🎤', title: 'Speech Coach', desc: 'We analyse your pitch, pace, fluency, and catch filler words instantly.' },
    { icon: '📊', title: 'Progress Charts', desc: 'Track your improvement session by session with beautiful charts.' },
    { icon: '🏆', title: 'Earn Badges', desc: 'Collect achievements like Eye Contact Hero and Confident Speaker!' },
    { icon: '🔒', title: 'Privacy First', desc: 'No videos stored. Only skill scores are saved, encrypted and safe.' },
];

export default function Landing() {
    const navigate = useNavigate();
    const { user } = useAuth();

    return (
        <div>
            {/* Hero */}
            <section style={{
                minHeight: '100vh', display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', textAlign: 'center',
                padding: '80px 24px',
                background: 'var(--grad-hero)',
            }}>
                <div style={{ fontSize: '4rem', marginBottom: 16, animation: 'avatar-bounce 2s ease-in-out infinite' }}>🎯</div>
                <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(2.2rem, 6vw, 4rem)', fontWeight: 900, marginBottom: 16, lineHeight: 1.15 }}>
                    Become a <span style={{ color: 'var(--primary-light)' }}>Confident</span> Speaker!
                </h1>
                <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: 580, marginBottom: 40, lineHeight: 1.7 }}>
                    Your personal AI coach helps you practice public speaking with real-time feedback,
                    fun badges, and progress tracking. Designed especially for school children. 🚀
                </p>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {user ? (
                        <button className="btn btn-primary btn-lg" onClick={() => navigate('/session')} id="start-session-btn">
                            Start Practicing 🎤
                        </button>
                    ) : (
                        <>
                            <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')} id="get-started-btn">
                                Get Started Free 🚀
                            </button>
                            <button className="btn btn-ghost btn-lg" onClick={() => navigate('/login')} id="signin-btn">
                                Sign In
                            </button>
                        </>
                    )}
                </div>
                {/* Score preview pills */}
                <div style={{ display: 'flex', gap: 12, marginTop: 48, flexWrap: 'wrap', justifyContent: 'center', opacity: .8 }}>
                    {['Posture 92%', 'Eye Contact 88%', 'Fluency 95%', 'Confidence 🔥'].map(l => (
                        <span key={l} className="chip" style={{ fontSize: '.85rem', padding: '6px 16px' }}>{l}</span>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="section" style={{ background: 'rgba(0,0,0,.25)' }}>
                <div className="container">
                    <h2 className="section-title text-center" style={{ marginBottom: 8 }}>Everything You Need to Shine ✨</h2>
                    <p className="section-sub text-center">Six powerful AI modules working together</p>
                    <div className="grid-3" style={{ marginTop: 40 }}>
                        {FEATURES.map((f, i) => (
                            <div key={i} className="card animate-fade-in" style={{ animationDelay: `${i * .07}s`, gap: 12, display: 'flex', flexDirection: 'column' }}>
                                <div style={{ fontSize: '2rem' }}>{f.icon}</div>
                                <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700 }}>{f.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '.9rem', lineHeight: 1.6 }}>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="section" style={{ textAlign: 'center' }}>
                <div className="container">
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '2.2rem', fontWeight: 800, marginBottom: 16 }}>
                        Ready to become a star speaker? 🌟
                    </h2>
                    <button className="btn btn-accent btn-lg animate-pulse" onClick={() => navigate('/register')} id="cta-register-btn">
                        Start Your Journey!
                    </button>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '.85rem', borderTop: '1px solid var(--glass-border)' }}>
                🔒 Privacy-safe · Child-friendly · AI-powered coaching · © 2026 PresentationCoach
            </footer>
        </div>
    );
}
