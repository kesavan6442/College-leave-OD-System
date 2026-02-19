import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import leaveService from '../services/leaveService';

const StudentDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ balance: 12, approved: 0, pending: 0, rejected: 0 });
    const [requests, setRequests] = useState([]);
    const [quickForm, setQuickForm] = useState({ leaveType: 'sick', fromDate: '', toDate: '' });
    const [successMsg, setSuccessMsg] = useState('');
    const [activeNav, setActiveNav] = useState('dashboard');
    const [showProfile, setShowProfile] = useState(false);

    const loadData = useCallback(() => {
        setStats(leaveService.getMyStats());
        setRequests(leaveService.getMyRequests());
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleQuickApply = (e) => {
        e.preventDefault();
        if (!quickForm.fromDate || !quickForm.toDate) return;
        const result = leaveService.applyLeave({
            leaveType: quickForm.leaveType,
            fromDate: quickForm.fromDate,
            toDate: quickForm.toDate,
            reason: `Quick ${quickForm.leaveType} leave request`,
        });
        if (result.success) {
            setSuccessMsg('Leave request submitted successfully!');
            setQuickForm({ leaveType: 'sick', fromDate: '', toDate: '' });
            loadData();
            setTimeout(() => setSuccessMsg(''), 3000);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const formatShortDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getDuration = (from, to) => {
        const d1 = new Date(from);
        const d2 = new Date(to);
        const diff = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
        return diff === 1 ? '1 Day' : `${diff} Days`;
    };

    const getInitials = (name) => {
        if (!name) return 'S';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const getStatusConfig = (status) => {
        switch (status) {
            case 'approved': return { label: 'Approved', color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: 'fa-check-circle' };
            case 'rejected': return { label: 'Rejected', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: 'fa-times-circle' };
            default: return { label: 'Pending', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: 'fa-clock' };
        }
    };

    const getLeaveTypeIcon = (type) => {
        if (type?.includes('Sick')) return { icon: 'fa-briefcase-medical', color: '#ef4444' };
        if (type?.includes('On-Duty') || type?.includes('OD')) return { icon: 'fa-building', color: '#6366f1' };
        if (type?.includes('Personal')) return { icon: 'fa-user', color: '#f59e0b' };
        if (type?.includes('Emergency')) return { icon: 'fa-exclamation-triangle', color: '#dc2626' };
        return { icon: 'fa-calendar', color: '#3b82f6' };
    };

    const balancePct = Math.round((stats.balance / 12) * 100);
    const circumference = 2 * Math.PI * 54;
    const dashOffset = circumference - (balancePct / 100) * circumference;

    // Styles
    const s = {
        page: { display: 'flex', minHeight: '100vh', background: '#f1f5f9', fontFamily: "'Inter', 'Plus Jakarta Sans', -apple-system, sans-serif" },
        sidebar: {
            width: '272px', background: 'linear-gradient(195deg, #1e293b 0%, #0f172a 100%)',
            color: '#fff', display: 'flex', flexDirection: 'column', position: 'fixed',
            top: 0, left: 0, bottom: 0, zIndex: 50, padding: '0',
            boxShadow: '4px 0 24px rgba(0,0,0,0.15)',
        },
        sidebarTop: {
            padding: '1.75rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)',
        },
        brand: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
        brandIcon: {
            width: '40px', height: '40px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
            boxShadow: '0 4px 12px rgba(99,102,241,0.4)',
        },
        brandText: { fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.02em' },
        brandSub: { fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' },
        navSection: { padding: '1.5rem 1rem', flex: 1 },
        navLabel: {
            fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)',
            padding: '0 0.75rem', marginBottom: '0.75rem',
        },
        navItem: (active) => ({
            display: 'flex', alignItems: 'center', gap: '0.875rem',
            padding: '0.75rem 1rem', borderRadius: '0.625rem',
            color: active ? '#fff' : 'rgba(255,255,255,0.55)',
            background: active ? 'rgba(99,102,241,0.2)' : 'transparent',
            border: active ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
            cursor: 'pointer', transition: 'all 0.2s ease', fontSize: '0.875rem',
            fontWeight: active ? 600 : 400, textDecoration: 'none', marginBottom: '0.25rem',
        }),
        navIcon: (active) => ({ fontSize: '1rem', width: '20px', textAlign: 'center', color: active ? '#818cf8' : 'inherit' }),
        profileBox: {
            margin: '0 1rem 1.5rem', padding: '1rem', borderRadius: '0.75rem',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
        },
        avatar: {
            width: '42px', height: '42px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.875rem', flexShrink: 0,
        },
        main: { marginLeft: '272px', flex: 1, padding: '0' },
        topBar: {
            background: '#fff', borderBottom: '1px solid #e2e8f0',
            padding: '1.25rem 2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            position: 'sticky', top: 0, zIndex: 40, backdropFilter: 'blur(12px)',
            backgroundColor: 'rgba(255,255,255,0.85)',
        },
        content: { padding: '2rem 2.5rem' },
        statsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1.25rem', marginBottom: '2rem' },
        statCard: (gradient) => ({
            background: '#fff', borderRadius: '1rem', padding: '1.5rem',
            border: '1px solid #e2e8f0', position: 'relative', overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        }),
        statGlow: (color) => ({
            position: 'absolute', top: '-20px', right: '-20px',
            width: '80px', height: '80px', borderRadius: '50%',
            background: color, opacity: 0.06, filter: 'blur(20px)',
        }),
        gridMain: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem' },
        tableCard: {
            background: '#fff', borderRadius: '1rem', border: '1px solid #e2e8f0',
            overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        },
        tableHead: {
            padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        },
        quickCard: {
            background: '#fff', borderRadius: '1rem', border: '1px solid #e2e8f0',
            overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        },
        quickHeader: {
            padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: '#fff',
        },
    };

    return (
        <div style={s.page}>
            {/* ─── Sidebar ─── */}
            <aside style={s.sidebar}>
                <div style={s.sidebarTop}>
                    <div style={s.brand}>
                        <div style={s.brandIcon}>
                            <i className="fas fa-graduation-cap"></i>
                        </div>
                        <div>
                            <div style={s.brandText}>LeaveDesk</div>
                            <div style={s.brandSub}>Student Portal</div>
                        </div>
                    </div>
                </div>

                <div style={s.navSection}>
                    <div style={s.navLabel}>Menu</div>
                    <Link to="/student-dashboard" style={s.navItem(activeNav === 'dashboard')}
                        onClick={() => setActiveNav('dashboard')}>
                        <i className="fas fa-th-large" style={s.navIcon(activeNav === 'dashboard')}></i>
                        <span>Dashboard</span>
                    </Link>
                    <Link to="/apply-leave" style={s.navItem(false)}>
                        <i className="fas fa-paper-plane" style={s.navIcon(false)}></i>
                        <span>Apply Leave</span>
                    </Link>
                    <Link to="/apply-od" style={s.navItem(false)}>
                        <i className="fas fa-briefcase" style={s.navIcon(false)}></i>
                        <span>Apply OD</span>
                    </Link>

                    <div style={{ ...s.navLabel, marginTop: '2rem' }}>Account</div>
                    <div style={s.navItem(showProfile)} onClick={() => setShowProfile(!showProfile)}>
                        <i className="fas fa-user-cog" style={s.navIcon(showProfile)}></i>
                        <span>My Profile</span>
                    </div>
                    <div style={{ ...s.navItem(false), color: '#f87171' }} onClick={handleLogout}>
                        <i className="fas fa-arrow-right-from-bracket" style={{ ...s.navIcon(false), color: '#f87171' }}></i>
                        <span>Sign Out</span>
                    </div>
                </div>

                {/* Sidebar Profile Card */}
                <div style={s.profileBox}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={s.avatar}>{getInitials(user?.name)}</div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {user?.name || 'Student'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                                {user?.registerNo || user?.email}
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ─── Main Content ─── */}
            <main style={s.main}>
                {/* Top Bar */}
                <div style={s.topBar}>
                    <div>
                        <h1 style={{ fontSize: '1.375rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>
                            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0] || 'Student'} 👋
                        </h1>
                        <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                            Here's an overview of your leave activity
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            background: '#f8fafc', padding: '0.5rem 1rem', borderRadius: '0.5rem',
                            border: '1px solid #e2e8f0', fontSize: '0.8rem', color: '#64748b',
                        }}>
                            <i className="fas fa-calendar-day"></i>
                            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{
                            padding: '0.5rem 0.875rem', borderRadius: '0.5rem',
                            background: '#f8fafc', border: '1px solid #e2e8f0',
                            fontSize: '0.8rem', fontWeight: 500, color: '#6366f1',
                        }}>
                            {user?.department || 'CSE'} · Year {user?.year || 'III'}
                        </div>
                    </div>
                </div>

                <div style={s.content}>
                    {/* Success Message */}
                    {successMsg && (
                        <div style={{
                            background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(16,185,129,0.04))',
                            border: '1px solid rgba(16,185,129,0.2)',
                            color: '#059669', padding: '1rem 1.25rem', borderRadius: '0.75rem',
                            marginBottom: '1.5rem', fontSize: '0.875rem', fontWeight: 500,
                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                            animation: 'fadeIn 0.3s ease',
                        }}>
                            <div style={{
                                width: '28px', height: '28px', borderRadius: '50%',
                                background: 'rgba(16,185,129,0.15)', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            }}>
                                <i className="fas fa-check" style={{ fontSize: '0.75rem' }}></i>
                            </div>
                            {successMsg}
                        </div>
                    )}

                    {/* Profile Panel */}
                    {showProfile && (
                        <div style={{
                            background: '#fff', borderRadius: '1rem', border: '1px solid #e2e8f0',
                            padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                            animation: 'fadeIn 0.3s ease',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                                <div style={{ ...s.avatar, width: '56px', height: '56px', fontSize: '1.125rem', borderRadius: '16px' }}>
                                    {getInitials(user?.name)}
                                </div>
                                <div>
                                    <h3 style={{ fontWeight: 700, fontSize: '1.125rem', color: '#0f172a' }}>{user?.name}</h3>
                                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>{user?.email}</p>
                                </div>
                                <button onClick={() => setShowProfile(false)} style={{
                                    marginLeft: 'auto', background: 'none', border: 'none',
                                    color: '#94a3b8', cursor: 'pointer', fontSize: '1rem',
                                }}>
                                    <i className="fas fa-times"></i>
                                </button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                                {[
                                    { label: 'Register No', value: user?.registerNo, icon: 'fa-id-badge' },
                                    { label: 'Department', value: user?.department, icon: 'fa-building-columns' },
                                    { label: 'Year', value: user?.year, icon: 'fa-calendar-alt' },
                                    { label: 'Phone', value: user?.phone, icon: 'fa-phone' },
                                ].map((item, i) => (
                                    <div key={i} style={{
                                        background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem',
                                        border: '1px solid #f1f5f9',
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <i className={`fas ${item.icon}`} style={{ fontSize: '0.75rem', color: '#94a3b8' }}></i>
                                            <span style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>{item.label}</span>
                                        </div>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>{item.value || '—'}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Stats Cards */}
                    <div style={s.statsRow}>
                        {/* Leave Balance — with Circular Progress */}
                        <div style={{ ...s.statCard(), display: 'flex', alignItems: 'center', gap: '1.25rem' }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}>
                            <div style={s.statGlow('#6366f1')}></div>
                            <div style={{ position: 'relative', width: '64px', height: '64px', flexShrink: 0 }}>
                                <svg width="64" height="64" style={{ transform: 'rotate(-90deg)' }}>
                                    <circle cx="32" cy="32" r="27" fill="none" stroke="#f1f5f9" strokeWidth="5" />
                                    <circle cx="32" cy="32" r="27" fill="none" stroke="url(#gradBalance)" strokeWidth="5"
                                        strokeDasharray={2 * Math.PI * 27} strokeDashoffset={2 * Math.PI * 27 - (balancePct / 100) * 2 * Math.PI * 27}
                                        strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
                                    <defs><linearGradient id="gradBalance" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#8b5cf6" /></linearGradient></defs>
                                </svg>
                                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', color: '#6366f1' }}>
                                    {stats.balance}
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Leave Balance</div>
                                <div style={{ fontSize: '1.375rem', fontWeight: 800, color: '#1e293b', marginTop: '0.125rem' }}>{stats.balance} <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#94a3b8' }}>/ 12 days</span></div>
                            </div>
                        </div>

                        {/* Approved */}
                        <div style={s.statCard()}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}>
                            <div style={s.statGlow('#10b981')}></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                                <div style={{
                                    width: '48px', height: '48px', borderRadius: '14px',
                                    background: 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(16,185,129,0.06))',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: '1px solid rgba(16,185,129,0.15)',
                                }}>
                                    <i className="fas fa-check-circle" style={{ color: '#10b981', fontSize: '1.125rem' }}></i>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Approved</div>
                            </div>
                            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b', marginTop: '1rem' }}>{String(stats.approved).padStart(2, '0')}</div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Total approved leaves</div>
                        </div>

                        {/* Pending */}
                        <div style={s.statCard()}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}>
                            <div style={s.statGlow('#f59e0b')}></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                                <div style={{
                                    width: '48px', height: '48px', borderRadius: '14px',
                                    background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(245,158,11,0.06))',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: '1px solid rgba(245,158,11,0.15)',
                                }}>
                                    <i className="fas fa-clock" style={{ color: '#f59e0b', fontSize: '1.125rem' }}></i>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Pending</div>
                            </div>
                            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b', marginTop: '1rem' }}>{String(stats.pending).padStart(2, '0')}</div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Awaiting approval</div>
                        </div>

                        {/* Rejected */}
                        <div style={s.statCard()}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}>
                            <div style={s.statGlow('#ef4444')}></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                                <div style={{
                                    width: '48px', height: '48px', borderRadius: '14px',
                                    background: 'linear-gradient(135deg, rgba(239,68,68,0.12), rgba(239,68,68,0.06))',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    border: '1px solid rgba(239,68,68,0.15)',
                                }}>
                                    <i className="fas fa-times-circle" style={{ color: '#ef4444', fontSize: '1.125rem' }}></i>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Rejected</div>
                            </div>
                            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b', marginTop: '1rem' }}>{String(stats.rejected).padStart(2, '0')}</div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>Declined requests</div>
                        </div>
                    </div>

                    {/* Main Grid: Table + Quick Apply */}
                    <div style={s.gridMain}>
                        {/* Requests Table */}
                        <div style={s.tableCard}>
                            <div style={s.tableHead}>
                                <div>
                                    <h3 style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>Recent Requests</h3>
                                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.125rem' }}>Your latest leave & OD applications</p>
                                </div>
                                <Link to="/apply-leave" style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                                    padding: '0.5rem 1rem', borderRadius: '0.5rem',
                                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                    color: '#fff', fontSize: '0.8rem', fontWeight: 600,
                                    textDecoration: 'none', boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
                                    transition: 'all 0.2s ease',
                                }}>
                                    <i className="fas fa-plus" style={{ fontSize: '0.7rem' }}></i>
                                    New Request
                                </Link>
                            </div>

                            <div style={{ padding: '0' }}>
                                {requests.length === 0 ? (
                                    <div style={{ padding: '3rem', textAlign: 'center' }}>
                                        <div style={{
                                            width: '64px', height: '64px', borderRadius: '50%',
                                            background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            margin: '0 auto 1rem', border: '2px dashed #e2e8f0',
                                        }}>
                                            <i className="fas fa-inbox" style={{ fontSize: '1.5rem', color: '#cbd5e1' }}></i>
                                        </div>
                                        <p style={{ fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>No requests yet</p>
                                        <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Apply for your first leave to see it here</p>
                                    </div>
                                ) : (
                                    requests.slice(0, 6).map((req, idx) => {
                                        const statusCfg = getStatusConfig(req.status);
                                        const typeCfg = getLeaveTypeIcon(req.type);
                                        return (
                                            <div key={req.id} style={{
                                                display: 'flex', alignItems: 'center', gap: '1rem',
                                                padding: '1rem 1.5rem', borderBottom: idx < Math.min(requests.length, 6) - 1 ? '1px solid #f1f5f9' : 'none',
                                                transition: 'background 0.15s ease',
                                                cursor: 'default',
                                            }}
                                                onMouseEnter={(e) => e.currentTarget.style.background = '#fafbfd'}
                                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                                                {/* Type Icon */}
                                                <div style={{
                                                    width: '40px', height: '40px', borderRadius: '10px',
                                                    background: `${typeCfg.color}11`, display: 'flex',
                                                    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                                    border: `1px solid ${typeCfg.color}22`,
                                                }}>
                                                    <i className={`fas ${typeCfg.icon}`} style={{ color: typeCfg.color, fontSize: '0.875rem' }}></i>
                                                </div>
                                                {/* Details */}
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>{req.type}</div>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.125rem' }}>
                                                        {formatShortDate(req.fromDate)} — {formatShortDate(req.toDate)} · {getDuration(req.fromDate, req.toDate)}
                                                    </div>
                                                </div>
                                                {/* Approval Stepper */}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}
                                                    title={`Faculty: ${req.facultyStatus} → HOD: ${req.hodStatus}`}>
                                                    {/* Faculty Step */}
                                                    <div style={{
                                                        width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.6rem',
                                                        background: req.facultyStatus === 'approved' ? '#10b981' : req.facultyStatus === 'rejected' ? '#ef4444' : '#e2e8f0',
                                                        color: req.facultyStatus === 'pending' ? '#94a3b8' : '#fff',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
                                                    }}>
                                                        {req.facultyStatus === 'approved' ? '✓' : req.facultyStatus === 'rejected' ? '✕' : 'F'}
                                                    </div>
                                                    <div style={{ width: '16px', height: '2px', background: req.facultyStatus === 'approved' ? '#10b981' : '#e2e8f0', borderRadius: '1px' }}></div>
                                                    {/* HOD Step */}
                                                    <div style={{
                                                        width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.6rem',
                                                        background: req.hodStatus === 'approved' ? '#10b981' : req.hodStatus === 'rejected' ? '#ef4444' : '#e2e8f0',
                                                        color: req.hodStatus === 'pending' ? '#94a3b8' : '#fff',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
                                                    }}>
                                                        {req.hodStatus === 'approved' ? '✓' : req.hodStatus === 'rejected' ? '✕' : 'H'}
                                                    </div>
                                                </div>
                                                {/* Status Badge */}
                                                <div style={{
                                                    padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                                    background: statusCfg.bg, color: statusCfg.color,
                                                    fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase',
                                                    letterSpacing: '0.03em', flexShrink: 0,
                                                    display: 'flex', alignItems: 'center', gap: '0.3rem',
                                                }}>
                                                    <i className={`fas ${statusCfg.icon}`} style={{ fontSize: '0.6rem' }}></i>
                                                    {statusCfg.label}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        {/* Quick Apply Panel */}
                        <div style={s.quickCard}>
                            <div style={s.quickHeader}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{
                                        width: '36px', height: '36px', borderRadius: '10px',
                                        background: 'rgba(255,255,255,0.15)', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                    }}>
                                        <i className="fas fa-bolt" style={{ fontSize: '0.9rem' }}></i>
                                    </div>
                                    <div>
                                        <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Quick Apply</h3>
                                        <p style={{ fontSize: '0.7rem', opacity: 0.7 }}>Fast-track your request</p>
                                    </div>
                                </div>
                            </div>

                            <div style={{ padding: '1.5rem' }}>
                                <form onSubmit={handleQuickApply}>
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                            Leave Type
                                        </label>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {[
                                                { value: 'sick', label: 'Sick', icon: 'fa-briefcase-medical' },
                                                { value: 'personal', label: 'Personal', icon: 'fa-user' },
                                                { value: 'od', label: 'On-Duty', icon: 'fa-building' },
                                            ].map((opt) => (
                                                <button key={opt.value} type="button"
                                                    onClick={() => setQuickForm({ ...quickForm, leaveType: opt.value })}
                                                    style={{
                                                        flex: 1, padding: '0.625rem 0.5rem', borderRadius: '0.5rem',
                                                        border: quickForm.leaveType === opt.value ? '2px solid #6366f1' : '1px solid #e2e8f0',
                                                        background: quickForm.leaveType === opt.value ? 'rgba(99,102,241,0.05)' : '#fff',
                                                        color: quickForm.leaveType === opt.value ? '#6366f1' : '#64748b',
                                                        cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600,
                                                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.375rem',
                                                        transition: 'all 0.2s ease', fontFamily: 'inherit',
                                                    }}>
                                                    <i className={`fas ${opt.icon}`} style={{ fontSize: '0.875rem' }}></i>
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>From</label>
                                            <input type="date" required value={quickForm.fromDate}
                                                onChange={(e) => setQuickForm({ ...quickForm, fromDate: e.target.value })}
                                                style={{
                                                    width: '100%', padding: '0.625rem 0.75rem', borderRadius: '0.5rem',
                                                    border: '1px solid #e2e8f0', fontSize: '0.8rem', fontFamily: 'inherit',
                                                    color: '#1e293b', background: '#fff', outline: 'none',
                                                    transition: 'border-color 0.2s', boxSizing: 'border-box',
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#6366f1'}
                                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>To</label>
                                            <input type="date" required value={quickForm.toDate}
                                                onChange={(e) => setQuickForm({ ...quickForm, toDate: e.target.value })}
                                                style={{
                                                    width: '100%', padding: '0.625rem 0.75rem', borderRadius: '0.5rem',
                                                    border: '1px solid #e2e8f0', fontSize: '0.8rem', fontFamily: 'inherit',
                                                    color: '#1e293b', background: '#fff', outline: 'none',
                                                    transition: 'border-color 0.2s', boxSizing: 'border-box',
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#6366f1'}
                                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'} />
                                        </div>
                                    </div>

                                    <button type="submit" style={{
                                        width: '100%', padding: '0.75rem', borderRadius: '0.625rem',
                                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.875rem',
                                        cursor: 'pointer', fontFamily: 'inherit',
                                        boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
                                        transition: 'all 0.2s ease', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                    }}
                                        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(99,102,241,0.45)'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(99,102,241,0.35)'; }}>
                                        <i className="fas fa-paper-plane" style={{ fontSize: '0.8rem' }}></i>
                                        Submit Request
                                    </button>
                                </form>

                                {/* Quick Actions */}
                                <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid #f1f5f9' }}>
                                    <p style={{ fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                        Quick Actions
                                    </p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <Link to="/apply-leave" style={{
                                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                                            padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #f1f5f9',
                                            textDecoration: 'none', color: '#475569', fontSize: '0.8rem', fontWeight: 500,
                                            transition: 'all 0.15s ease', background: '#fafbfd',
                                        }}
                                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#f1f5f9'; e.currentTarget.style.background = '#fafbfd'; }}>
                                            <div style={{
                                                width: '28px', height: '28px', borderRadius: '6px',
                                                background: 'rgba(16,185,129,0.1)', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                <i className="fas fa-file-medical" style={{ fontSize: '0.7rem', color: '#10b981' }}></i>
                                            </div>
                                            Detailed Leave Form
                                            <i className="fas fa-chevron-right" style={{ marginLeft: 'auto', fontSize: '0.65rem', color: '#cbd5e1' }}></i>
                                        </Link>
                                        <Link to="/apply-od" style={{
                                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                                            padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #f1f5f9',
                                            textDecoration: 'none', color: '#475569', fontSize: '0.8rem', fontWeight: 500,
                                            transition: 'all 0.15s ease', background: '#fafbfd',
                                        }}
                                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#f1f5f9'; e.currentTarget.style.background = '#fafbfd'; }}>
                                            <div style={{
                                                width: '28px', height: '28px', borderRadius: '6px',
                                                background: 'rgba(99,102,241,0.1)', display: 'flex',
                                                alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                <i className="fas fa-briefcase" style={{ fontSize: '0.7rem', color: '#6366f1' }}></i>
                                            </div>
                                            On-Duty Application
                                            <i className="fas fa-chevron-right" style={{ marginLeft: 'auto', fontSize: '0.65rem', color: '#cbd5e1' }}></i>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default StudentDashboard;
