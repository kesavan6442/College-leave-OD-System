import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import odService from '../services/odService';

const ODApplication = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        odType: 'seminar',
        fromDate: '',
        toDate: '',
        description: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (new Date(formData.fromDate) > new Date(formData.toDate)) {
            setError('From Date cannot be after To Date.');
            return;
        }

        setIsSubmitting(true);
        setTimeout(() => {
            const result = odService.applyOD(formData);
            if (result.success) {
                navigate('/student-dashboard');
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
                            <Link to="/student-dashboard" className="sidebar-nav-link">
                                <i className="fas fa-chart-line"></i>
                                <span>Dashboard</span>
                            </Link>
                        </li>
                        <li className="sidebar-nav-item">
                            <Link to="/apply-leave" className="sidebar-nav-link">
                                <i className="fas fa-calendar-plus"></i>
                                <span>Apply Leave</span>
                            </Link>
                        </li>
                        <li className="sidebar-nav-item">
                            <Link to="/apply-od" className="sidebar-nav-link active">
                                <i className="fas fa-calendar-check"></i>
                                <span>Apply OD</span>
                            </Link>
                        </li>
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
                        <h2>Apply On-Duty (OD)</h2>
                        <p className="subtitle" style={{ marginTop: 0 }}>Register your official college activities</p>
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
                            <label>OD Type</label>
                            <select
                                value={formData.odType}
                                onChange={(e) => setFormData({ ...formData, odType: e.target.value })}
                                required
                            >
                                <option value="seminar">Seminar/Workshop</option>
                                <option value="symposium">Symposium</option>
                                <option value="placement">Placement Activity</option>
                                <option value="sports">Sports</option>
                                <option value="other">Other Official Work</option>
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
                            <label>Activity/Event Description</label>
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
                                placeholder="Details of the event or activity..."
                                required
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            ></textarea>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <button type="submit" style={{ width: 'auto', padding: '0.75rem 2rem' }} disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <i className="fas fa-spinner fa-spin"></i> Submitting...
                                    </span>
                                ) : 'Submit OD Request'}
                            </button>
                            <Link to="/student-dashboard" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Cancel</Link>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default ODApplication;
