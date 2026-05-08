import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProgress, getBadges, getStreak } from '../api/client';
import {
    LineChart, Line, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend,
} from 'recharts';
import Avatar from '../components/Avatar/Avatar';

export default function StudentDashboard() {
    const { user } = useAuth();
    const [progress, setProgress] = useState([]);
    const [streak, setStreak] = useState(null);
    const [badges, setBadges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const [pr, st, bd] = await Promise.all([
                    getProgress(user.userId),
                    getStreak(user.userId),
                    getBadges(user.userId),
                ]);
                setProgress(pr.data);
                setStreak(st.data);
                setBadges(bd.data.filter(b => b.earned));
            } catch (_) { }
            setLoading(false);
        }
        load();
    }, [user.userId]);

    const avgConf = progress.length
        ? (progress.reduce((a, p) => a + p.confidence_score, 0) / progress.length)
        : 0;

    const latest = progress[progress.length - 1] || {};
    const xpForLevel = streak ? (streak.total_xp % 300) : 0;

    if (loading) return <div className="loader"><div className="spinner" /></div>;

    return (
        <div className="container section">
            <h1 className="section-title">📊 My Progress Dashboard</h1>
            <p className="section-sub">Keep practising — you're getting better every session! 🌟</p>

            {/* Stat Cards */}
            <div className="grid-4" style={{ marginBottom: 32 }}>
                <div className="stat-card">
                    <span className="stat-card__label">Overall Confidence</span>
                    <span className="stat-card__value" style={{ color: 'var(--primary-light)' }}>
                        {Math.round(avgConf * 100)}%
                    </span>
                    <span className="stat-card__sub">avg across {progress.length} sessions</span>
                </div>
                <div className="stat-card">
                    <span className="stat-card__label">🔥 Current Streak</span>
                    <span className="stat-card__value" style={{ color: 'var(--accent)' }}>
                        {streak?.current_streak ?? 0} days
                    </span>
                    <span className="stat-card__sub">best: {streak?.longest_streak ?? 0} days</span>
                </div>
                <div className="stat-card">
                    <span className="stat-card__label">⚡ Total XP</span>
                    <span className="stat-card__value" style={{ color: 'var(--success)' }}>
                        {streak?.total_xp ?? 0}
                    </span>
                    <span className="stat-card__sub">Level {streak?.level ?? 1}</span>
                </div>
                <div className="stat-card">
                    <span className="stat-card__label">🏆 Badges Earned</span>
                    <span className="stat-card__value" style={{ color: 'var(--accent)' }}>
                        {badges.length}
                    </span>
                    <span className="stat-card__sub">keep going for more!</span>
                </div>
            </div>

            {/* XP Bar */}
            {streak && (
                <div className="card" style={{ marginBottom: 28, padding: '18px 24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700 }}>⚡ Level {streak.level}</span>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '.85rem' }}>{xpForLevel}/300 XP to next level</span>
                    </div>
                    <div className="xp-bar">
                        <div className="xp-bar__fill" style={{ width: `${(xpForLevel / 300 * 100).toFixed(1)}%` }} />
                    </div>
                </div>
            )}

            <div className="grid-2" style={{ marginBottom: 28, gap: 24 }}>
                {/* Confidence Trend */}
                <div className="card card--chart">
                    <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 16, paddingLeft: 8 }}>
                        📈 Confidence Over Sessions
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <LineChart data={progress}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                            <XAxis dataKey="session_title" tick={{ fill: '#A09EC0', fontSize: 11 }}
                                tickFormatter={t => t.replace('Session ', '')} />
                            <YAxis domain={[0, 1]} tick={{ fill: '#A09EC0', fontSize: 11 }}
                                tickFormatter={v => `${Math.round(v * 100)}%`} />
                            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, color: '#F1F0FF' }}
                                formatter={v => [`${Math.round(v * 100)}%`]} />
                            <Line type="monotone" dataKey="confidence_score" stroke="#A78BFA" strokeWidth={2.5}
                                dot={{ fill: '#A78BFA', strokeWidth: 2, r: 5 }} name="Confidence" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Skill Bars */}
                <div className="card card--chart">
                    <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 16, paddingLeft: 8 }}>
                        🔍 Skill Comparison (Latest Session)
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={[{
                            name: 'Latest',
                            'Eye Contact': Math.round((latest.eye_contact_score || 0) * 100),
                            'Posture': Math.round((latest.posture_score || 0) * 100),
                            'Fluency': Math.round((latest.fluency_score || 0) * 100),
                            'Confidence': Math.round((latest.confidence_score || 0) * 100),
                        }]}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                            <XAxis dataKey="name" tick={{ fill: '#A09EC0' }} />
                            <YAxis domain={[0, 100]} tick={{ fill: '#A09EC0', fontSize: 11 }} tickFormatter={v => `${v}%`} />
                            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, color: '#F1F0FF' }}
                                formatter={v => [`${v}%`]} />
                            <Legend wrapperStyle={{ color: '#A09EC0', fontSize: 12 }} />
                            <Bar dataKey="Eye Contact" fill="#A78BFA" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="Posture" fill="#34D399" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="Fluency" fill="#60A5FA" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="Confidence" fill="#F472B6" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Fluency Trend */}
            <div className="card card--chart" style={{ marginBottom: 28 }}>
                <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 16, paddingLeft: 8 }}>
                    🎤 Eye Contact & Fluency Growth
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={progress}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                        <XAxis dataKey="date" tick={{ fill: '#A09EC0', fontSize: 11 }} />
                        <YAxis domain={[0, 1]} tick={{ fill: '#A09EC0', fontSize: 11 }} tickFormatter={v => `${Math.round(v * 100)}%`} />
                        <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, color: '#F1F0FF' }}
                            formatter={v => [`${Math.round(v * 100)}%`]} />
                        <Legend wrapperStyle={{ color: '#A09EC0', fontSize: 12 }} />
                        <Line type="monotone" dataKey="eye_contact_score" stroke="#60A5FA" strokeWidth={2} name="Eye Contact" dot={{ r: 4 }} />
                        <Line type="monotone" dataKey="fluency_score" stroke="#34D399" strokeWidth={2} name="Fluency" dot={{ r: 4 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Earned badges preview */}
            {badges.length > 0 && (
                <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontWeight: 800, marginBottom: 16 }}>🏆 Your Earned Badges</h2>
                    <div className="grid-4">
                        {badges.map(b => (
                            <div key={b.key} className="badge-card earned">
                                <span className="badge-card__icon">{b.icon}</span>
                                <span className="badge-card__name">{b.name}</span>
                                <span className="badge-card__xp">+{b.xp_reward} XP</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
