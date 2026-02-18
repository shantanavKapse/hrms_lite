import { useState, useEffect } from 'react';
import { getDashboardStats, getAttendanceSummary } from '../services/api';

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [summary, setSummary] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                const [statsRes, summaryRes] = await Promise.all([
                    getDashboardStats(),
                    getAttendanceSummary(),
                ]);
                setStats(statsRes.data);
                setSummary(summaryRes.data);
            } catch (err) {
                setError('Failed to load dashboard data. Make sure the backend is running.');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    const statCards = stats
        ? [
            {
                label: 'Total Employees',
                value: stats.total_employees,
                icon: '👥',
                color: 'var(--color-primary)',
                bg: 'var(--color-primary-light)',
            },
            {
                label: 'Present Today',
                value: stats.present_today,
                icon: '✅',
                color: 'var(--color-success)',
                bg: 'var(--color-success-light)',
            },
            {
                label: 'Absent Today',
                value: stats.absent_today,
                icon: '❌',
                color: 'var(--color-danger)',
                bg: 'var(--color-danger-light)',
            },
            {
                label: 'Total Records',
                value: stats.total_attendance_records,
                icon: '📋',
                color: 'var(--color-warning)',
                bg: 'var(--color-warning-light)',
            },
        ]
        : [];

    return (
        <>
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Overview of your HR operations</p>
                </div>
            </div>

            <div className="page-content">
                {error && (
                    <div className="alert alert-error" style={{ marginBottom: '24px' }}>
                        <span>⚠️</span>
                        <span>{error}</span>
                    </div>
                )}

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner" />
                        <p className="loading-text">Loading dashboard...</p>
                    </div>
                ) : (
                    <>
                        <div className="stats-grid">
                            {statCards.map((card) => (
                                <div
                                    key={card.label}
                                    className="stat-card"
                                    style={{ '--stat-color': card.color, '--stat-bg': card.bg }}
                                >
                                    <div className="stat-icon">{card.icon}</div>
                                    <div className="stat-info">
                                        <p className="stat-label">{card.label}</p>
                                        <p className="stat-value">{card.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Attendance Summary Table */}
                        <div className="card">
                            <div className="card-header">
                                <h2 className="card-title">Attendance Summary</h2>
                                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                                    All-time per employee
                                </span>
                            </div>

                            {summary.length === 0 ? (
                                <div className="empty-state" style={{ padding: '40px' }}>
                                    <div className="empty-state-icon">📊</div>
                                    <p className="empty-state-title">No attendance data yet</p>
                                    <p className="empty-state-text">Start marking attendance to see summary here.</p>
                                </div>
                            ) : (
                                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Employee</th>
                                                <th>Department</th>
                                                <th>Present Days</th>
                                                <th>Absent Days</th>
                                                <th>Attendance Rate</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {summary.map((row) => {
                                                const rate = row.total_days > 0
                                                    ? Math.round((row.total_present / row.total_days) * 100)
                                                    : 0;
                                                return (
                                                    <tr key={row.employee_id}>
                                                        <td>
                                                            <div className="employee-id-cell">
                                                                <div className="avatar">
                                                                    {row.employee_name.charAt(0).toUpperCase()}
                                                                </div>
                                                                <div>
                                                                    <div className="employee-name">{row.employee_name}</div>
                                                                    <div className="employee-email">{row.employee_code}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className="badge badge-dept">{row.department}</span>
                                                        </td>
                                                        <td>
                                                            <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                                                                {row.total_present}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span style={{ color: 'var(--color-danger)', fontWeight: 600 }}>
                                                                {row.total_absent}
                                                            </span>
                                                        </td>
                                                        <td style={{ minWidth: '160px' }}>
                                                            <div className="progress-bar-wrapper">
                                                                <div className="progress-bar-bg">
                                                                    <div
                                                                        className="progress-bar-fill"
                                                                        style={{ width: `${rate}%` }}
                                                                    />
                                                                </div>
                                                                <span className="progress-label">{rate}%</span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
