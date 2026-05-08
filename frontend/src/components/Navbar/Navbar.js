import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => { logout(); navigate('/'); };

    const studentLinks = [
        { to: '/session', label: '🎤 Practice' },
        { to: '/dashboard', label: '📊 Progress' },
        { to: '/achievements', label: '🏆 Badges' },
    ];
    const teacherLinks = [
        { to: '/teacher', label: '📊 Class View' },
        { to: '/achievements', label: '🏆 Leaderboard' },
    ];
    const links = user?.role === 'teacher' ? teacherLinks : studentLinks;

    return (
        <nav className="navbar">
            <div className="container navbar__inner">
                <div className="navbar__logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                    🎯 Presentation<span>Coach</span>
                </div>
                <div className="navbar__links">
                    {links.map(l => (
                        <NavLink key={l.to} to={l.to} className={({ isActive }) =>
                            `navbar__link${isActive ? ' active' : ''}`}>{l.label}</NavLink>
                    ))}
                    <span className="navbar__link" style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>
                        Hi, {user?.username} ✨
                    </span>
                    <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
                </div>
            </div>
        </nav>
    );
}
