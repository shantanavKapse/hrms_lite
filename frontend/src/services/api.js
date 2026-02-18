import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ── Employee APIs ──────────────────────────────────────────────────────────

export const getEmployees = () => api.get('/api/employees');
export const createEmployee = (data) => api.post('/api/employees', data);
export const deleteEmployee = (id) => api.delete(`/api/employees/${id}`);

// ── Attendance APIs ────────────────────────────────────────────────────────

export const getAttendance = (params = {}) => api.get('/api/attendance', { params });
export const markAttendance = (data) => api.post('/api/attendance', data);
export const getAttendanceSummary = () => api.get('/api/attendance/summary');

// ── Dashboard APIs ─────────────────────────────────────────────────────────

export const getDashboardStats = () => api.get('/api/dashboard');

export default api;
