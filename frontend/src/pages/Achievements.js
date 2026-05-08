import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getBadges, getStreak, getLeaderboard } from '../api/client';

export default function Achievements() {
    const { user } = useAuth();
    const [badges, setBadges] = useState([]);
    const [streak, setStreak] = useState(null);
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const [bd, st, lb] = await Promise.all([
                    getBadges(user.userId),
                    getStreak(user.userId),
                    getLeaderboard(),
                ]);
                setBadges(bd.data);
                setStreak(st.data);
                setLeaderboard(lb.data);
            } catch (_) { }
            setLoading(false);
        }
        load();
    }, [user.userId]);

    const earned = badges.filter(b => b.earned);
    const locked = badges.filter(b => !b.earned);
    const xpForLevel = streak ? (streak.total_xp % 300) : 0;

    if (loading) return <div className="loader"><div className="spinner" /></div>;

    return (
        <div className="container section">
            <h1 className="section-title">🏆 Achievements & Badges</h1>
            <p className="section-sub">Unlock badges by practising and improving your skills!</p>

            {/* Streak + Level Hero */}
            {streak && (
                <div className="card animate-fade-in" style={{
                    marginBottom: 32, padding: '28px 32px',
                    background: 'linear-gradient(135deg, rgba(124,58,237,.2), rgba(245,158,11,.12))',
                    border: '1px solid rgba(245,158,11,.25)',
                    display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'center',
                }}>
                    <div style={{ fontSize: '4rem' }}>⭐</div>
                    <div style={{ flex: 1, minWidth: 200 }}>
                        <h2 style={{ fontFamily: 'var(--font-head)', fontWeight: 900, fontSize: '1.5rem', marginBottom: 4 }}>
                            Level {streak.level} — {user.username}
                        </h2>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12, flexWrap: 'wrap' }}>
                            <span className="chip chip-success">🔥 {streak.current_streak} day streak</span>
                            <span className="chip">⚡ {streak.total_xp} XP total</span>
                            <span className="chip">🏆 {earned.length} badges earned</span>
                        </div>
                        <div className="xp-bar" style={{ maxWidth: 360 }}>
                            <div className="xp-bar__fill" style={{ width: `${(xpForLevel / 300 * 100).toFixed(1)}%` }} />
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '.8rem', marginTop: 6 }}>
                            {xpForLevel}/300 XP to Level {streak.level + 1}
                        </p>
                    </div>
                </div>
            )}

            {/* Earned badges */}
            {earned.length > 0 && (
                <>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontWeight: 800, marginBottom: 16 }}>✅ Earned Badges</h2>
                    <div className="grid-4" style={{ marginBottom: 36 }}>
                        {earned.map(b => (
                            <div key={b.key} className="badge-card earned animate-fade-in">
                                <span className="badge-card__icon">{b.icon}</span>
                                <span className="badge-card__name">{b.name}</span>
                                <span className="badge-card__desc">{b.description}</span>
                                <span className="badge-card__xp">+{b.xp_reward} XP</span>
                                <div style={{
                                    position: 'absolute', top: 8, right: 8,
                                    background: 'rgba(16,185,129,.25)', borderRadius: 99,
                                    padding: '2px 8px', fontSize: '.7rem', fontWeight: 700, color: 'var(--success)',
                                }}>✓ Earned</div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Locked badges */}
            {locked.length > 0 && (
                <>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontWeight: 800, marginBottom: 16, color: 'var(--text-secondary)' }}>
                        🔒 Locked Badges — Keep Practising!
                    </h2>
                    <div className="grid-4" style={{ marginBottom: 40 }}>
                        {locked.map(b => (
                            <div key={b.key} className="badge-card locked">
                                <span className="badge-card__icon">{b.icon}</span>
                                <span className="badge-card__name">{b.name}</span>
                                <span className="badge-card__desc">{b.description}</span>
                                <span className="badge-card__xp">+{b.xp_reward} XP</span>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Leaderboard */}
            <h2 style={{ fontFamily: 'var(--font-head)', fontWeight: 800, marginBottom: 16 }}>🥇 Global Leaderboard</h2>
            <div className="card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {leaderboard.map((entry, i) => (
                        <div key={entry.username} style={{
                            display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px',
                            background: entry.username === user.username ? 'rgba(124,58,237,.12)' : 'rgba(255,255,255,.03)',
                            borderRadius: 'var(--radius-md)',
                            border: entry.username === user.username ? '1px solid rgba(124,58,237,.3)' : '1px solid var(--glass-border)',
                            transition: 'background .2s',
                        }}>
                            <span style={{
                                fontFamily: 'var(--font-head)', fontWeight: 900, fontSize: '1.2rem', minWidth: 36, textAlign: 'center',
                                color: i === 0 ? '#F59E0B' : i === 1 ? '#94A3B8' : i === 2 ? '#CD7F32' : 'var(--text-muted)',
                            }}>
                                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${entry.rank}`}
                            </span>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700 }}>{entry.username} {entry.username === user.username ? '(you)' : ''}</div>
                                <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>Level {entry.level} · {entry.streak}🔥</div>
                            </div>
                            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, color: 'var(--accent)', fontSize: '1rem' }}>
                                {entry.total_xp} XP
                            </span>
                        </div>
                    ))}
                    {leaderboard.length === 0 && (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 24 }}>No entries yet — be the first!</p>
                    )}
                </div>
            </div>
        </div>
    );
}
