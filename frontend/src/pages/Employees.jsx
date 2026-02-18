import { useState, useEffect, useCallback } from 'react';
import { getEmployees, createEmployee, deleteEmployee } from '../services/api';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { useToast } from '../components/Toast';

const DEPARTMENTS = [
    'Engineering', 'Product', 'Design', 'Marketing',
    'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Support',
];

const initialForm = { employee_id: '', full_name: '', email: '', department: '' };

export default function Employees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const toast = useToast();

    const loadEmployees = useCallback(async () => {
        try {
            setError(null);
            const res = await getEmployees();
            setEmployees(res.data);
        } catch {
            setError('Failed to load employees. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadEmployees(); }, [loadEmployees]);

    const validate = () => {
        const errs = {};
        if (!form.employee_id.trim()) errs.employee_id = 'Employee ID is required';
        if (!form.full_name.trim()) errs.full_name = 'Full name is required';
        if (!form.email.trim()) errs.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
        if (!form.department) errs.department = 'Department is required';
        setFormErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setSubmitting(true);
        try {
            await createEmployee(form);
            toast('Employee added successfully!', 'success');
            setShowAddModal(false);
            setForm(initialForm);
            setFormErrors({});
            loadEmployees();
        } catch (err) {
            const msg = err.response?.data?.detail || 'Failed to add employee.';
            toast(msg, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedEmployee) return;
        setSubmitting(true);
        try {
            await deleteEmployee(selectedEmployee.id);
            toast(`${selectedEmployee.full_name} has been removed.`, 'success');
            setShowDeleteModal(false);
            setSelectedEmployee(null);
            loadEmployees();
        } catch {
            toast('Failed to delete employee.', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const filtered = employees.filter((e) =>
        e.full_name.toLowerCase().includes(search.toLowerCase()) ||
        e.employee_id.toLowerCase().includes(search.toLowerCase()) ||
        e.email.toLowerCase().includes(search.toLowerCase()) ||
        e.department.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">Employees</h1>
                    <p className="page-subtitle">Manage your organization's workforce</p>
                </div>
                <div className="page-header-actions">
                    <button className="btn btn-primary" onClick={() => { setShowAddModal(true); setForm(initialForm); setFormErrors({}); }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Add Employee
                    </button>
                </div>
            </div>

            <div className="page-content">
                {error && (
                    <div className="alert alert-error" style={{ marginBottom: '24px' }}>
                        <span>⚠️</span><span>{error}</span>
                    </div>
                )}

                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            All Employees
                            {!loading && (
                                <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--color-text-muted)', marginLeft: '8px' }}>
                                    ({filtered.length})
                                </span>
                            )}
                        </h2>
                        <div className="toolbar">
                            <div className="search-input-wrapper">
                                <svg className="search-input-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                                <input
                                    className="form-input search-input"
                                    placeholder="Search employees..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner" />
                            <p className="loading-text">Loading employees...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <EmptyState
                            icon="👤"
                            title={search ? 'No results found' : 'No employees yet'}
                            description={search ? 'Try a different search term.' : 'Add your first employee to get started.'}
                            action={!search && (
                                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                                    Add Employee
                                </button>
                            )}
                        />
                    ) : (
                        <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Employee ID</th>
                                        <th>Department</th>
                                        <th>Joined</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((emp) => (
                                        <tr key={emp.id}>
                                            <td>
                                                <div className="employee-id-cell">
                                                    <div className="avatar">{emp.full_name.charAt(0).toUpperCase()}</div>
                                                    <div>
                                                        <div className="employee-name">{emp.full_name}</div>
                                                        <div className="employee-email">{emp.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <code style={{ fontSize: '12px', background: 'var(--color-surface-2)', padding: '2px 8px', borderRadius: '4px', color: 'var(--color-primary)' }}>
                                                    {emp.employee_id}
                                                </code>
                                            </td>
                                            <td><span className="badge badge-dept">{emp.department}</span></td>
                                            <td style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>
                                                {new Date(emp.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => { setSelectedEmployee(emp); setShowDeleteModal(true); }}
                                                >
                                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
                                                    </svg>
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Employee Modal */}
            <Modal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="Add New Employee"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setShowAddModal(false)} disabled={submitting}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                            {submitting ? 'Adding...' : 'Add Employee'}
                        </button>
                    </>
                }
            >
                <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label">Employee ID <span>*</span></label>
                            <input
                                className="form-input"
                                placeholder="e.g. EMP001"
                                value={form.employee_id}
                                onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                            />
                            {formErrors.employee_id && <p className="form-error">⚠ {formErrors.employee_id}</p>}
                        </div>
                        <div className="form-group">
                            <label className="form-label">Department <span>*</span></label>
                            <select
                                className="form-select"
                                value={form.department}
                                onChange={(e) => setForm({ ...form, department: e.target.value })}
                            >
                                <option value="">Select department</option>
                                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                            </select>
                            {formErrors.department && <p className="form-error">⚠ {formErrors.department}</p>}
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Full Name <span>*</span></label>
                        <input
                            className="form-input"
                            placeholder="e.g. Jane Smith"
                            value={form.full_name}
                            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        />
                        {formErrors.full_name && <p className="form-error">⚠ {formErrors.full_name}</p>}
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address <span>*</span></label>
                        <input
                            className="form-input"
                            type="email"
                            placeholder="e.g. jane@company.com"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                        {formErrors.email && <p className="form-error">⚠ {formErrors.email}</p>}
                    </div>
                </form>
            </Modal>

            {/* Delete Confirm Modal */}
            <Modal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                title="Delete Employee"
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)} disabled={submitting}>Cancel</button>
                        <button className="btn btn-danger" onClick={handleDelete} disabled={submitting}>
                            {submitting ? 'Deleting...' : 'Yes, Delete'}
                        </button>
                    </>
                }
            >
                <div className="confirm-content">
                    <div className="confirm-icon">🗑️</div>
                    <h3 style={{ textAlign: 'center', fontSize: '16px' }}>
                        Delete {selectedEmployee?.full_name}?
                    </h3>
                    <p className="confirm-text">
                        This will permanently remove the employee and all their attendance records. This action cannot be undone.
                    </p>
                </div>
            </Modal>
        </>
    );
}
