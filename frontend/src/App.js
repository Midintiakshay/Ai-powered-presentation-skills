import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import CoachingSession from './pages/CoachingSession';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import Achievements from './pages/Achievements';
import Navbar from './components/Navbar/Navbar';

/** Protect routes that require login */
function Protected({ children }) {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
    const { user } = useAuth();
    return (
        <>
            <div className="orb orb-1" />
            <div className="orb orb-2" />
            <div className="orb orb-3" />
            {user && <Navbar />}
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/session" element={<Protected><CoachingSession /></Protected>} />
                <Route path="/dashboard" element={<Protected><StudentDashboard /></Protected>} />
                <Route path="/teacher" element={<Protected><TeacherDashboard /></Protected>} />
                <Route path="/achievements" element={<Protected><Achievements /></Protected>} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}
