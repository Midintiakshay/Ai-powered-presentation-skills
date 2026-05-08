import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login as loginApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const res = await loginApi(form);
            login(res.data);
            navigate(res.data.role === 'teacher' ? '/teacher' : '/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="full-page flex items-center justify-center" style={{ padding: '40px 24px' }}>
            <div style={{ width: '100%', maxWidth: 440 }}>
                <div className="text-center" style={{ marginBottom: 32 }}>
                    <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎯</div>
                    <h1 style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', fontWeight: 800 }}>Welcome Back!</h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Sign in to continue your practice</p>
                </div>

                <div className="card">
                    {error && <div className="alert alert-error">{error}</div>}
                    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="login-email">Email</label>
                            <input id="login-email" type="email" className="form-input" placeholder="your@email.com"
                                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label" htmlFor="login-password">Password</label>
                            <input id="login-password" type="password" className="form-input" placeholder="••••••••"
                                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                        </div>
                        <button type="submit" className="btn btn-primary w-full" id="login-submit-btn" disabled={loading}>
                            {loading ? '⏳ Signing in…' : 'Sign In 🚀'}
                        </button>
                    </form>
                    <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: '.9rem' }}>
                        New here? <Link to="/register" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Create an account</Link>
                    </p>
                </div>

                {/* Demo hint */}
                <div className="card" style={{ marginTop: 16, padding: '14px 20px' }}>
                    <p style={{ fontSize: '.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                        🧪 Demo accounts: <code style={{ color: 'var(--primary-light)' }}>alice@student.edu</code> or{' '}
                        <code style={{ color: 'var(--primary-light)' }}>teacher@school.edu</code> — password: <code>Password123!</code>
                    </p>
                </div>
            </div>
        </div>
    );
}
