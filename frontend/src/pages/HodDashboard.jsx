import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import leaveService from '../services/leaveService';
import db from '../services/api';

const HodDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [pendingRequests, setPendingRequests] = useState([]);
    const [allRequests, setAllRequests] = useState([]);
    const [successMsg, setSuccessMsg] = useState('');
    const [activeTab, setActiveTab] = useState('pending');

    const loadData = useCallback(() => {
        setPendingRequests(leaveService.getPendingForHod());
        setAllRequests(leaveService.getAllRequests());
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleVerify = (reqId, studentName) => {
        leaveService.hodAction(reqId, 'approved');
        showSuccess(`✅ Verified and approved ${studentName}'s request`);
        loadData();
    };

    const handleReject = (reqId, studentName) => {
        const reason = window.prompt(`Reason for rejecting ${studentName}'s request:`);
        if (reason === null) return;
        leaveService.hodAction(reqId, 'rejected');
        showSuccess(`❌ Rejected ${studentName}'s request`);
        loadData();
    };

    const facultyUsers = db.getUsers().filter(u => u.role === 'faculty');
    const approvedTotal = allRequests.filter(r => r.status === 'approved').length;
    const rejectedTotal = allRequests.filter(r => r.status === 'rejected').length;

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <i className="fas fa-user-tie"></i>
                    <span>HOD Portal</span>
                </div>
                <nav>
                    <ul className="sidebar-nav">
                        <li className="sidebar-nav-item">
                            <Link to="/hod-dashboard" className="sidebar-nav-link active">
                                <i className="fas fa-home"></i>
                                <span>Overview</span>
                            </Link>
                        </li>
                        <li className="sidebar-nav-item">
                            <a href="#approvals" className="sidebar-nav-link" onClick={(e) => { e.preventDefault(); setActiveTab('pending'); }}
                                style={activeTab === 'pending' ? { background: 'rgba(79,70,229,0.08)' } : {}}>
                                <i className="fas fa-file-signature"></i>
                                <span>Final Approvals ({pendingRequests.length})</span>
                            </a>
                        </li>
                        <li className="sidebar-nav-item">
                            <a href="#analytics" className="sidebar-nav-link" onClick={(e) => { e.preventDefault(); setActiveTab('analytics'); }}
                                style={activeTab === 'analytics' ? { background: 'rgba(79,70,229,0.08)' } : {}}>
                                <i className="fas fa-chart-pie"></i>
                                <span>Dept Analytics</span>
                            </a>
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
                        <h2>Welcome, {user?.name || 'HOD'}</h2>
                        <p className="subtitle" style={{ marginTop: 0 }}>Head of Department - {user?.department || 'CSE'}</p>
                    </div>
                </header>

                {successMsg && (
                    <div style={{
                        background: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        color: '#10b981',
                        padding: '0.75rem 1rem',
                        borderRadius: '0.5rem',
                        marginBottom: '1.5rem',
                        fontSize: '0.875rem',
                    }}>
                        {successMsg}
                    </div>
                )}

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon primary">
                            <i className="fas fa-users"></i>
                        </div>
                        <div className="stat-info">
                            <h3>Total Faculty</h3>
                            <p>{facultyUsers.length} Staff Members</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon warning">
                            <i className="fas fa-clock"></i>
                        </div>
                        <div className="stat-info">
                            <h3>Pending HOD Action</h3>
                            <p>{pendingRequests.length} Requests</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon success">
                            <i className="fas fa-check-double"></i>
                        </div>
                        <div className="stat-info">
                            <h3>Fully Approved</h3>
                            <p>{approvedTotal} Total</p>
                        </div>
                    </div>
                </div>

                {activeTab === 'pending' && (
                    <div className="table-container">
                        <div className="table-header">
                            <h3 style={{ fontSize: '1.125rem' }}>Final Approvals (Faculty-Approved Requests)</h3>
                        </div>
                        <table>
                            <thead>
                                <tr>
                                    <th>Student Name</th>
                                    <th>Reg No</th>
                                    <th>Type</th>
                                    <th>Dates</th>
                                    <th>Reason</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingRequests.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                            <i className="fas fa-check-double" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', display: 'block', color: '#10b981' }}></i>
                                            No pending approvals. All requests are processed!
                                        </td>
                                    </tr>
                                ) : (
                                    pendingRequests.map((req) => (
                                        <tr key={req.id}>
                                            <td style={{ fontWeight: 500 }}>{req.studentName}</td>
                                            <td style={{ color: 'var(--text-muted)' }}>{req.registerNo}</td>
                                            <td>{req.type}</td>
                                            <td style={{ color: 'var(--text-muted)' }}>
                                                {formatDate(req.fromDate)} - {formatDate(req.toDate)}
                                            </td>
                                            <td>{req.reason}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: '#10b981' }}
                                                        onClick={() => handleVerify(req.id, req.studentName)}>
                                                        <i className="fas fa-check"></i> Verify
                                                    </button>
                                                    <button style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: '#ef4444' }}
                                                        onClick={() => handleReject(req.id, req.studentName)}>
                                                        <i className="fas fa-times"></i> Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'analytics' && (
                    <div className="table-container">
                        <div className="table-header">
                            <h3 style={{ fontSize: '1.125rem' }}>Department Analytics</h3>
                        </div>
                        <div style={{ padding: '2rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                                <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1.5rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                                    <p style={{ fontSize: '2rem', fontWeight: 700, color: '#10b981' }}>{approvedTotal}</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Approved</p>
                                </div>
                                <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1.5rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                                    <p style={{ fontSize: '2rem', fontWeight: 700, color: '#ef4444' }}>{rejectedTotal}</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Rejected</p>
                                </div>
                                <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '1.5rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                                    <p style={{ fontSize: '2rem', fontWeight: 700, color: '#f59e0b' }}>{allRequests.filter(r => r.status === 'pending').length}</p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Still Pending</p>
                                </div>
                            </div>

                            <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>All Requests History</h4>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Type</th>
                                        <th>Faculty Status</th>
                                        <th>HOD Status</th>
                                        <th>Overall</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allRequests.map((req) => (
                                        <tr key={req.id}>
                                            <td>{req.studentName}</td>
                                            <td>{req.type}</td>
                                            <td>
                                                <span className={`status-badge status-${req.facultyStatus}`}>
                                                    {req.facultyStatus}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`status-badge status-${req.hodStatus}`}>
                                                    {req.hodStatus}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`status-badge status-${req.status}`}>
                                                    {req.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default HodDashboard;
