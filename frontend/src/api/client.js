/**
 * Axios API client — all backend calls go through here.
 * Token is kept in memory (not localStorage) for privacy.
 */
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const client = axios.create({ baseURL: BASE_URL });

// In-memory token store
let _token = null;
export const setToken = (t) => { _token = t; };
export const clearToken = () => { _token = null; };

// Attach JWT to every request
client.interceptors.request.use((config) => {
    if (_token) config.headers.Authorization = `Bearer ${_token}`;
    return config;
});

// ── Auth ──────────────────────────────────────────────────────
export const register = (data) => client.post('/auth/register', data);
export const login = (data) => client.post('/auth/login', data);

// ── Sessions ──────────────────────────────────────────────────
export const createSession = (userId, title) =>
    client.post(`/sessions?user_id=${userId}`, { title });
export const listSessions = (userId) =>
    client.get(`/sessions?user_id=${userId}`);
export const endSession = (sessionId) =>
    client.post(`/sessions/${sessionId}/end`);

// ── Analysis ──────────────────────────────────────────────────
export const analyzeFrame = (payload) => client.post('/analyze', payload);

// ── Progress ──────────────────────────────────────────────────
export const getProgress = (userId) => client.get(`/progress/${userId}`);
export const getClassOverview = (tid) => client.get(`/progress/teacher/${tid}/class`);

// ── Gamification ─────────────────────────────────────────────
export const getBadges = (userId) => client.get(`/gamification/badges/${userId}`);
export const getStreak = (userId) => client.get(`/gamification/streak/${userId}`);
export const awardSession = (userId, sessionId) =>
    client.post(`/gamification/award-session/${userId}?session_id=${sessionId}`);
export const getLeaderboard = () => client.get('/gamification/leaderboard');

export default client;
