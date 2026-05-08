import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getClassOverview, getLeaderboard } from '../api/client';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function TeacherDashboard() {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const [cl, lb] = await Promise.all([
                    getClassOverview(user.userId),
                    getLeaderboard(),
                ]);
                setStudents(cl.data);
                setLeaderboard(lb.data);
            } catch (_) { }
            setLoading(false);
        }
        load();
    }, [user.userId]);

    const avgClass = students.length
        ? (students.reduce((a, s) => a + s.avg_confidence, 0) / students.length * 100).toFixed(1)
        : 0;

    if (loading) return <div className="loader"><div className="spinner" /></div>;

    return (
        <div className="container section">
            <h1 className="section-title">📊 Teacher Dashboard</h1>
            <p className="section-sub">Track your students' progress and celebrate their growth 🌟</p>

            {/* Quick stats */}
            <div className="grid-3" style={{ marginBottom: 32 }}>
                <div className="stat-card">
                    <span className="stat-card__label">Total Students</span>
                    <span className="stat-card__value" style={{ color: 'var(--primary-light)' }}>{students.length}</span>
                </div>
                <div className="stat-card">
                    <span className="stat-card__label">Class Avg Confidence</span>
                    <span className="stat-card__value" style={{ color: 'var(--success)' }}>{avgClass}%</span>
                </div>
                <div className="stat-card">
                    <span className="stat-card__label">Total Sessions</span>
                    <span className="stat-card__value" style={{ color: 'var(--accent)' }}>
                        {students.reduce((a, s) => a + s.total_sessions, 0)}
                    </span>
                </div>
            </div>

            <div className="grid-2" style={{ gap: 24, marginBottom: 28 }}>
                {/* Class confidence chart */}
                <div className="card card--chart">
                    <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 16, paddingLeft: 8 }}>
                        📈 Class Confidence Levels
                    </h3>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={students.map(s => ({ name: s.username, score: Math.round(s.avg_confidence * 100) }))}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                            <XAxis dataKey="name" tick={{ fill: '#A09EC0', fontSize: 11 }} />
                            <YAxis domain={[0, 100]} tick={{ fill: '#A09EC0', fontSize: 11 }} tickFormatter={v => `${v}%`} />
                            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, color: '#F1F0FF' }}
                                formatter={v => [`${v}%`, 'Confidence']} />
                            <Bar dataKey="score" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Leaderboard */}
                <div className="card">
                    <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 16 }}>🏆 XP Leaderboard</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {leaderboard.slice(0, 8).map((entry, i) => (
                            <div key={entry.username} style={{
                                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                                background: 'rgba(255,255,255,.03)', borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--glass-border)',
                            }}>
                                <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.1rem', minWidth: 28, color: i === 0 ? '#F59E0B' : i === 1 ? '#94A3B8' : i === 2 ? '#CD7F32' : 'var(--text-muted)' }}>
                                    #{entry.rank}
                                </span>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, fontSize: '.9rem' }}>{entry.username}</div>
                                    <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>
                                        Lv.{entry.level} · {entry.streak}🔥 streak
                                    </div>
                                </div>
                                <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, color: 'var(--accent)', fontSize: '.95rem' }}>
                                    {entry.total_xp} XP
                                </span>
                            </div>
                        ))}
                        {leaderboard.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No data yet</p>}
                    </div>
                </div>
            </div>

            {/* Student table */}
            <div className="card">
                <h3 style={{ fontFamily: 'var(--font-head)', fontWeight: 700, marginBottom: 16 }}>👥 Student Overview</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Grade</th>
                                <th>Sessions</th>
                                <th>Avg Confidence</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map(s => (
                                <tr key={s.user_id}>
                                    <td><strong>{s.full_name}</strong><br /><span style={{ color: 'var(--text-muted)', fontSize: '.8rem' }}>@{s.username}</span></td>
                                    <td>{s.grade}</td>
                                    <td>{s.total_sessions}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div style={{ flex: 1, background: 'rgba(255,255,255,.07)', borderRadius: 99, height: 6, overflow: 'hidden', minWidth: 80 }}>
                                                <div style={{
                                                    width: `${Math.round(s.avg_confidence * 100)}%`, height: '100%', borderRadius: 99,
                                                    background: s.avg_confidence >= .7 ? 'var(--success)' : s.avg_confidence >= .5 ? 'var(--accent)' : 'var(--danger)'
                                                }} />
                                            </div>
                                            <span style={{ fontWeight: 600, fontSize: '.85rem' }}>{Math.round(s.avg_confidence * 100)}%</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`chip ${s.avg_confidence >= .7 ? 'chip-success' : 'chip-warn'}`}>
                                            {s.avg_confidence >= .7 ? '🌟 Great' : s.avg_confidence >= .5 ? '📈 Improving' : '💪 Needs Help'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {students.length === 0 && (
                                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No students found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
