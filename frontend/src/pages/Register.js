import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ROLES = ['student', 'teacher', 'parent'];
const GRADES = ['Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'];

export default function Register() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({
        email: '', username: '', password: '', full_name: '',
        role: 'student', grade: '', consent_given: false,
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const onSubmit = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        if (!form.consent_given) { setError('Please give consent to proceed.'); setLoading(false); return; }
        try {
            const res = await registerApi(form);
            login(res.data);
            navigate(form.role === 'teacher' ? '/teacher' : '/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Registration failed.');
        } finally { setLoading(false); }
    };

    return (
        <div className="full-page flex items-center justify-center" style={{ padding: '40px 24px' }}>
            <div style={{ width: '100%', maxWidth: 480 }}>
                <div className="text-center" style={{ marginBottom: 28 }}>
                    <div style={{ fontSize: '3rem' }}>🚀</div>
                    <h1 style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', fontWeight: 800, marginTop: 8 }}>Create Your Account</h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Start your coaching journey today!</p>
                </div>

                <div className="card">
                    {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
                    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="grid-2" style={{ gap: 14 }}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="reg-fname">Full Name</label>
                                <input id="reg-fname" className="form-input" placeholder="Alice Green"
                                    value={form.full_name} onChange={e => set('full_name', e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="reg-username">Username</label>
                                <input id="reg-username" className="form-input" placeholder="alice_star" required
                                    value={form.username} onChange={e => set('username', e.target.value)} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label" htmlFor="reg-email">Email</label>
                            <input id="reg-email" type="email" className="form-input" placeholder="alice@student.edu" required
                                value={form.email} onChange={e => set('email', e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label className="form-label" htmlFor="reg-password">Password</label>
                            <input id="reg-password" type="password" className="form-input" placeholder="min 6 characters" required
                                value={form.password} onChange={e => set('password', e.target.value)} />
                        </div>
                        <div className="grid-2" style={{ gap: 14 }}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="reg-role">I am a…</label>
                                <select id="reg-role" className="form-input form-select"
                                    value={form.role} onChange={e => set('role', e.target.value)}>
                                    {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                                </select>
                            </div>
                            {form.role === 'student' && (
                                <div className="form-group">
                                    <label className="form-label" htmlFor="reg-grade">Grade</label>
                                    <select id="reg-grade" className="form-input form-select"
                                        value={form.grade} onChange={e => set('grade', e.target.value)}>
                                        <option value="">Select grade</option>
                                        {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                                    </select>
                                </div>
                            )}
                        </div>

                        {/* Privacy consent */}
                        <div style={{ background: 'rgba(255,255,255,.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '14px 16px' }}>
                            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', fontSize: '.875rem', color: 'var(--text-secondary)' }}>
                                <input id="reg-consent" type="checkbox" checked={form.consent_given}
                                    onChange={e => set('consent_given', e.target.checked)}
                                    style={{ width: 18, height: 18, marginTop: 2, accentColor: 'var(--primary)' }} />
                                <span>
                                    🔒 I understand that <strong style={{ color: 'var(--text-primary)' }}>no video is stored</strong>.
                                    Only skill scores are saved. I consent to AI analysis for coaching purposes.
                                </span>
                            </label>
                        </div>

                        <button type="submit" id="register-submit-btn" className="btn btn-primary w-full" disabled={loading}>
                            {loading ? '⏳ Creating account…' : 'Create Account 🎉'}
                        </button>
                    </form>
                    <p style={{ textAlign: 'center', marginTop: 18, color: 'var(--text-secondary)', fontSize: '.9rem' }}>
                        Already have an account? <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
