import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import leaveService from '../services/leaveService';

const LeaveApplication = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        leaveType: 'sick',
        fromDate: '',
        toDate: '',
        reason: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        // Validate dates
        if (new Date(formData.fromDate) > new Date(formData.toDate)) {
            setError('From Date cannot be after To Date.');
            return;
        }

        setIsSubmitting(true);
        setTimeout(() => {
            const result = leaveService.applyLeave(formData);
            if (result.success) {
                // Redirect based on role
                const dashboardPath = user?.role === 'faculty' ? '/faculty-dashboard' : '/student-dashboard';
                navigate(dashboardPath);
            } else {
                setError(result.message || 'Failed to submit. Please try again.');
            }
            setIsSubmitting(false);
        }, 600);
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const dashboardPath = user?.role === 'faculty' ? '/faculty-dashboard' : '/student-dashboard';

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <i className="fas fa-graduation-cap"></i>
                    <span>College Portal</span>
                </div>
                <nav>
                    <ul className="sidebar-nav">
                        <li className="sidebar-nav-item">
                            <Link to={dashboardPath} className="sidebar-nav-link">
                                <i className="fas fa-chart-line"></i>
                                <span>Dashboard</span>
                            </Link>
                        </li>
                        <li className="sidebar-nav-item">
                            <Link to="/apply-leave" className="sidebar-nav-link active">
                                <i className="fas fa-calendar-plus"></i>
                                <span>Apply Leave</span>
                            </Link>
                        </li>
                        {user?.role === 'student' && (
                            <li className="sidebar-nav-item">
                                <Link to="/apply-od" className="sidebar-nav-link">
                                    <i className="fas fa-calendar-check"></i>
                                    <span>Apply OD</span>
                                </Link>
                            </li>
                        )}
                    </ul>
                </nav>
                <div style={{ marginTop: 'auto' }}>
                    <button onClick={handleLogout} className="sidebar-nav-link" style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}>
                        <i className="fas fa-sign-out-alt"></i>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <header className="top-bar">
                    <div className="welcome-section">
                        <h2>Apply Leave</h2>
                        <p className="subtitle" style={{ marginTop: 0 }}>Request your absence for approval</p>
                    </div>
                </header>

                <div className="login-box" style={{ margin: '0', maxWidth: '100%', textAlign: 'left' }}>
                    {error && (
                        <div style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#ef4444',
                            padding: '0.75rem 1rem',
                            borderRadius: '0.5rem',
                            marginBottom: '1rem',
                            fontSize: '0.875rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                        }}>
                            <i className="fas fa-exclamation-circle"></i>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Leave Type</label>
                            <select
                                value={formData.leaveType}
                                onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                                required
                            >
                                <option value="sick">Sick Leave</option>
                                <option value="personal">Personal Leave</option>
                                <option value="emergency">Emergency Leave</option>
                            </select>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label>From Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.fromDate}
                                    onChange={(e) => setFormData({ ...formData, fromDate: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>To Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.toDate}
                                    onChange={(e) => setFormData({ ...formData, toDate: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Reason for Leave</label>
                            <textarea
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid var(--card-border)',
                                    minHeight: '120px',
                                    fontFamily: 'inherit',
                                    fontSize: '0.9rem',
                                    resize: 'vertical',
                                }}
                                placeholder="Explain your reason here..."
                                required
                                value={formData.reason}
                                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                            ></textarea>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <button type="submit" style={{ width: 'auto', padding: '0.75rem 2rem' }} disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <i className="fas fa-spinner fa-spin"></i> Submitting...
                                    </span>
                                ) : 'Submit Application'}
                            </button>
                            <Link to={dashboardPath} style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Cancel</Link>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default LeaveApplication;
