import { useState, useEffect, useCallback } from 'react';
import { getEmployees, getAttendance, markAttendance } from '../services/api';
import EmptyState from '../components/EmptyState';
import { useToast } from '../components/Toast';

const today = new Date().toISOString().split('T')[0];

export default function Attendance() {
    const [employees, setEmployees] = useState([]);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const toast = useToast();

    // Filters
    const [filterEmployee, setFilterEmployee] = useState('');
    const [filterDate, setFilterDate] = useState('');

    // Mark attendance form
    const [form, setForm] = useState({ employee_id: '', date: today, status: 'Present' });
    const [formErrors, setFormErrors] = useState({});

    const loadData = useCallback(async () => {
        try {
            setError(null);
            const params = {};
            if (filterEmployee) params.employee_id = filterEmployee;
            if (filterDate) params.date = filterDate;
            const [empRes, attRes] = await Promise.all([
                getEmployees(),
                getAttendance(params),
            ]);
            setEmployees(empRes.data);
            setRecords(attRes.data);
        } catch {
            setError('Failed to load attendance data.');
        } finally {
            setLoading(false);
        }
    }, [filterEmployee, filterDate]);

    useEffect(() => { loadData(); }, [loadData]);

    const validate = () => {
        const errs = {};
        if (!form.employee_id) errs.employee_id = 'Please select an employee';
        if (!form.date) errs.date = 'Date is required';
        if (!form.status) errs.status = 'Status is required';
        setFormErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleMarkAttendance = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setSubmitting(true);
        try {
            await markAttendance({
                employee_id: parseInt(form.employee_id),
                date: form.date,
                status: form.status,
            });
            toast('Attendance marked successfully!', 'success');
            setForm({ employee_id: '', date: today, status: 'Present' });
            setFormErrors({});
            loadData();
        } catch (err) {
            const msg = err.response?.data?.detail || 'Failed to mark attendance.';
            toast(msg, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const getEmployeeName = (id) => {
        const emp = employees.find((e) => e.id === id);
        return emp ? emp.full_name : 'Unknown';
    };

    return (
        <>
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">Attendance</h1>
                    <p className="page-subtitle">Track and manage daily employee attendance</p>
                </div>
            </div>

            <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {error && (
                    <div className="alert alert-error">
                        <span>⚠️</span><span>{error}</span>
                    </div>
                )}

                {/* Mark Attendance Card */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Mark Attendance</h2>
                    </div>
                    <form onSubmit={handleMarkAttendance}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '16px', alignItems: 'flex-end' }}>
                            <div className="form-group">
                                <label className="form-label">Employee <span>*</span></label>
                                <select
                                    className="form-select"
                                    value={form.employee_id}
                                    onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                                >
                                    <option value="">Select employee</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.full_name} ({emp.employee_id})
                                        </option>
                                    ))}
                                </select>
                                {formErrors.employee_id && <p className="form-error">⚠ {formErrors.employee_id}</p>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Date <span>*</span></label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={form.date}
                                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                                    max={today}
                                />
                                {formErrors.date && <p className="form-error">⚠ {formErrors.date}</p>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Status <span>*</span></label>
                                <select
                                    className="form-select"
                                    value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                                >
                                    <option value="Present">Present</option>
                                    <option value="Absent">Absent</option>
                                </select>
                            </div>

                            <div>
                                <button type="submit" className="btn btn-primary" disabled={submitting || employees.length === 0}>
                                    {submitting ? 'Saving...' : '✓ Mark'}
                                </button>
                            </div>
                        </div>

                        {employees.length === 0 && !loading && (
                            <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                                ⚠️ No employees found. Add employees first before marking attendance.
                            </p>
                        )}
                    </form>
                </div>

                {/* Records Card */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            Attendance Records
                            {!loading && (
                                <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--color-text-muted)', marginLeft: '8px' }}>
                                    ({records.length})
                                </span>
                            )}
                        </h2>
                        <div className="toolbar">
                            <select
                                className="form-select"
                                style={{ width: 'auto', minWidth: '180px' }}
                                value={filterEmployee}
                                onChange={(e) => setFilterEmployee(e.target.value)}
                            >
                                <option value="">All Employees</option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.full_name}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="date"
                                className="form-input"
                                style={{ width: 'auto' }}
                                value={filterDate}
                                onChange={(e) => setFilterDate(e.target.value)}
                                max={today}
                            />
                            {(filterEmployee || filterDate) && (
                                <button
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => { setFilterEmployee(''); setFilterDate(''); }}
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner" />
                            <p className="loading-text">Loading records...</p>
                        </div>
                    ) : records.length === 0 ? (
                        <EmptyState
                            icon="📅"
                            title="No attendance records"
                            description={
                                filterEmployee || filterDate
                                    ? 'No records match your filters.'
                                    : 'Start marking attendance to see records here.'
                            }
                        />
                    ) : (
                        <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Employee ID</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Day</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {records.map((rec) => {
                                        const d = new Date(rec.date + 'T00:00:00');
                                        return (
                                            <tr key={rec.id}>
                                                <td>
                                                    <div className="employee-id-cell">
                                                        <div className="avatar">
                                                            {(rec.employee?.full_name || getEmployeeName(rec.employee_id)).charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="employee-name">
                                                            {rec.employee?.full_name || getEmployeeName(rec.employee_id)}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <code style={{ fontSize: '12px', background: 'var(--color-surface-2)', padding: '2px 8px', borderRadius: '4px', color: 'var(--color-primary)' }}>
                                                        {rec.employee?.employee_id || '—'}
                                                    </code>
                                                </td>
                                                <td style={{ color: 'var(--color-text)', fontWeight: 500 }}>
                                                    {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                                <td>
                                                    <span className={`badge ${rec.status === 'Present' ? 'badge-present' : 'badge-absent'}`}>
                                                        {rec.status === 'Present' ? '✓' : '✗'} {rec.status}
                                                    </span>
                                                </td>
                                                <td style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>
                                                    {d.toLocaleDateString('en-US', { weekday: 'long' })}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
