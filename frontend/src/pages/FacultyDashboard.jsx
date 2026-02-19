import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import leaveService from '../services/leaveService';
import db from '../services/api';

const FacultyDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [facultyData, setFacultyData] = useState({
        name: 'Faculty Name',
        email: 'faculty@example.com',
        subject: 'Subject',
        avatar: 'F'
    });

    const [pendingRequests, setPendingRequests] = useState([]);
    const [allRequests, setAllRequests] = useState([]);
    const [proctees, setProctees] = useState([]);
    const [students, setStudents] = useState([]);
    const [successMsg, setSuccessMsg] = useState('');

    const loadData = useCallback(() => {
        setPendingRequests(leaveService.getPendingForFaculty());
        setAllRequests(leaveService.getAllRequests());

        // Load proctees and students from user data
        if (user) {
            const freshUser = db.getUserByEmail(user.email);
            if (freshUser) {
                setProctees(freshUser.proctees || []);
                setStudents(freshUser.students || []);
            }
        }
    }, [user]);

    useEffect(() => {
        if (user) {
            setFacultyData({
                name: user.name || 'Faculty Name',
                email: user.email || 'faculty@example.com',
                subject: user.subject || 'Subject',
                avatar: (user.name || 'F').charAt(0).toUpperCase()
            });
        }
        loadData();
    }, [user, loadData]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const showSuccess = (msg) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleApprove = (reqId, studentName) => {
        leaveService.facultyAction(reqId, 'approved');
        showSuccess(`✅ Approved request for ${studentName}`);
        loadData();
    };

    const handleReject = (reqId, studentName) => {
        const reason = window.prompt(`Reason for rejecting ${studentName}'s request:`);
        if (reason === null) return;
        leaveService.facultyAction(reqId, 'rejected');
        showSuccess(`❌ Rejected request for ${studentName}`);
        loadData();
    };

    const addStudent = (type) => {
        const studentName = prompt(`Enter student name to add to ${type} list:`);
        if (!studentName || !studentName.trim()) return;

        const freshUser = db.getUserByEmail(user.email);
        if (!freshUser) return;

        if (type === 'proctee') {
            const updatedProctees = [...(freshUser.proctees || []), studentName.trim()];
            db.updateUser(freshUser.id, { proctees: updatedProctees });
            setProctees(updatedProctees);
        } else {
            const updatedStudents = [...(freshUser.students || []), studentName.trim()];
            db.updateUser(freshUser.id, { students: updatedStudents });
            setStudents(updatedStudents);
        }
        showSuccess(`✅ ${studentName} added to ${type} list.`);
    };

    const removeStudent = (type) => {
        const freshUser = db.getUserByEmail(user.email);
        if (!freshUser) return;

        const list = type === 'proctee' ? (freshUser.proctees || []) : (freshUser.students || []);
        if (list.length === 0) {
            alert(`No ${type}s to remove.`);
            return;
        }

        const studentName = prompt(`Enter student name to remove from ${type} list:\n\nCurrent list: ${list.join(', ')}`);
        if (!studentName || !studentName.trim()) return;

        const filtered = list.filter(s => s.toLowerCase() !== studentName.trim().toLowerCase());
        if (filtered.length === list.length) {
            alert(`"${studentName}" not found in ${type} list.`);
            return;
        }

        if (type === 'proctee') {
            db.updateUser(freshUser.id, { proctees: filtered });
            setProctees(filtered);
        } else {
            db.updateUser(freshUser.id, { students: filtered });
            setStudents(filtered);
        }
        showSuccess(`🗑️ ${studentName} removed from ${type} list.`);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'approved': return <span className="status-badge status-approved">✅ Approved</span>;
            case 'rejected': return <span className="status-badge status-rejected">❌ Rejected</span>;
            default: return <span className="status-badge status-pending">⏳ Pending</span>;
        }
    };

    // Generate mock CGPA/attendance for display
    const getMockCgpa = (idx) => {
        const cgpas = [8.5, 9.1, 7.8, 8.9, 8.2, 9.4, 7.5, 8.7, 9.0, 8.3];
        return cgpas[idx % cgpas.length];
    };

    const getMockAttendance = (idx) => {
        const atts = [92, 88, 95, 78, 91, 85, 97, 82, 90, 86];
        return atts[idx % atts.length];
    };

    const getAttClass = (pct) => pct >= 90 ? 'high' : pct >= 85 ? 'mid' : 'low';

    return (
        <div className="bg-page">
            {/* Top Nav */}
            <header className="topnav">
                <div className="topnav-inner">
                    <div className="topnav-brand">
                        <div className="brand-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" /><path d="M22 10v6" /><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" /></svg>
                        </div>
                        <span className="brand-text">Faculty Portal</span>
                    </div>
                    <div className="topnav-actions">
                        <button className="icon-btn notification-btn" onClick={() => {
                            alert(`📬 Notifications:\n\n• ${pendingRequests.length} pending approval requests\n• ${allRequests.filter(r => r.facultyStatus === 'approved').length} approved requests\n• ${allRequests.filter(r => r.facultyStatus === 'rejected').length} rejected requests`);
                        }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
                            {pendingRequests.length > 0 && <span className="notification-dot"></span>}
                        </button>
                        <button onClick={handleLogout} className="logout-btn">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                            <span className="logout-text">Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="dashboard-main">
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

                {/* Faculty Info + Permission */}
                <div className="info-row fade-in">
                    <div className="card faculty-card">
                        <div className="faculty-avatar">{facultyData.avatar}</div>
                        <div className="faculty-details">
                            <h1 className="faculty-name">{facultyData.name}</h1>
                            <div className="faculty-meta">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" /></svg>
                                <span>{facultyData.subject}</span>
                            </div>
                            <div className="faculty-meta">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                                <span>{facultyData.email}</span>
                            </div>
                        </div>
                    </div>
                    <Link to="/apply-leave" className="card permission-card">
                        <div className="permission-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></svg>
                        </div>
                        <div className="permission-text">
                            <h3>Apply for Permission</h3>
                            <p>Submit a new request</p>
                        </div>
                        <svg className="chevron" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                    </Link>
                </div>

                {/* Stat Cards */}
                <div className="stats-grid">
                    <div className="card stat-card fade-in" style={{ animationDelay: '0ms' }}>
                        <div className="stat-icon stat-icon-blue">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                        </div>
                        <p className="stat-value">{students.length}</p>
                        <p className="stat-label">Total Students</p>
                    </div>
                    <div className="card stat-card fade-in" style={{ animationDelay: '100ms' }}>
                        <div className="stat-icon stat-icon-teal">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" /></svg>
                        </div>
                        <p className="stat-value">{proctees.length}</p>
                        <p className="stat-label">Total Proctees</p>
                    </div>
                    <div className="card stat-card fade-in" style={{ animationDelay: '200ms' }}>
                        <div className="stat-icon stat-icon-amber">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                        </div>
                        <p className="stat-value">{pendingRequests.length}</p>
                        <p className="stat-label">Pending Requests</p>
                    </div>
                    <div className="card stat-card fade-in" style={{ animationDelay: '300ms' }}>
                        <div className="stat-icon stat-icon-purple">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                        </div>
                        <p className="stat-value">{allRequests.filter(r => r.facultyStatus !== 'pending').length}</p>
                        <p className="stat-label">Processed</p>
                    </div>
                </div>

                {/* Proctees & Students */}
                <div className="lists-grid">
                    <div className="card list-card fade-in" style={{ animationDelay: '200ms' }}>
                        <div className="list-header">
                            <div className="list-title">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="hsl(175,60%,40%)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" /></svg>
                                <h2>Proctees</h2>
                            </div>
                            <span className="list-badge">{proctees.length} students</span>
                            <div>
                                <button onClick={() => addStudent('proctee')} className="btn-approve">Add Student</button>
                                <button onClick={() => removeStudent('proctee')} className="btn-reject">Remove Student</button>
                            </div>
                        </div>
                        <div className="list-body">
                            {proctees.length === 0 ? (
                                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    No proctees added yet. Click "Add Student" to get started.
                                </div>
                            ) : (
                                proctees.map((name, idx) => (
                                    <div className="list-item" key={idx}>
                                        <div>
                                            <p className="item-name">{name}</p>
                                            <p className="item-sub">CS{21 + Math.floor(idx / 3)}B{String((idx + 1) * 11).padStart(3, '0')} • Year {idx < 4 ? 'III' : 'II'}</p>
                                        </div>
                                        <span className="cgpa">{getMockCgpa(idx)}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                    <div className="card list-card fade-in" style={{ animationDelay: '300ms' }}>
                        <div className="list-header">
                            <div className="list-title">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="hsl(215,80%,28%)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                                <h2>Students</h2>
                            </div>
                            <span className="list-badge">{students.length} total</span>
                            <div>
                                <button onClick={() => addStudent('student')} className="btn-approve">Add Student</button>
                                <button onClick={() => removeStudent('student')} className="btn-reject">Remove Student</button>
                            </div>
                        </div>
                        <div className="list-body">
                            {students.length === 0 ? (
                                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    No students added yet. Click "Add Student" to get started.
                                </div>
                            ) : (
                                students.map((name, idx) => {
                                    const pct = getMockAttendance(idx);
                                    return (
                                        <div className="list-item" key={idx}>
                                            <div>
                                                <p className="item-name">{name}</p>
                                                <p className="item-sub">CS{21 + Math.floor(idx / 3)}B{String((idx + 1) * 7).padStart(3, '0')} • Section {idx % 2 === 0 ? 'A' : 'B'}</p>
                                            </div>
                                            <span className={`attendance ${getAttClass(pct)}`}>{pct}%</span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Leave/OD Requests */}
                <div className="card table-card fade-in" style={{ animationDelay: '400ms' }}>
                    <div className="list-header">
                        <div className="list-title">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="hsl(35,95%,55%)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></svg>
                            <h2>Requests for Leave / OD</h2>
                        </div>
                    </div>
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Type</th>
                                    <th>Date</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    <th className="text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allRequests.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                            No requests found.
                                        </td>
                                    </tr>
                                ) : (
                                    allRequests.slice(0, 10).map((req) => (
                                        <tr key={req.id}>
                                            <td className="td-name">{req.studentName}</td>
                                            <td><span className="type-badge">{req.type}</span></td>
                                            <td className="td-muted">
                                                {new Date(req.fromDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </td>
                                            <td className="td-muted">{req.reason}</td>
                                            <td>{getStatusBadge(req.facultyStatus)}</td>
                                            <td className="td-actions">
                                                {req.facultyStatus === 'pending' ? (
                                                    <>
                                                        <button className="btn-approve" onClick={() => handleApprove(req.id, req.studentName)}>Approve</button>
                                                        <button className="btn-reject" onClick={() => handleReject(req.id, req.studentName)}>Reject</button>
                                                    </>
                                                ) : null}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FacultyDashboard;
