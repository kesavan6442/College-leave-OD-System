import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const StudentLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate small delay for UX
        setTimeout(() => {
            const result = login('student', email, password);
            if (result.success) {
                navigate('/student-dashboard');
            } else {
                setError(result.message);
            }
            setIsLoading(false);
        }, 500);
    };

    return (
        <div className="login-box">
            <div className="auth-mobile-logo">
                <div className="mobile-icon">
                    <i className="fas fa-user-graduate"></i>
                </div>
                <h1>Student Portal</h1>
            </div>
            <Link to="/" className="back"><i className="fas fa-arrow-left"></i> Back to Home</Link>
            <h1>Student Login</h1>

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
                    <label>Email / ID</label>
                    <input
                        type="text"
                        required
                        placeholder="Enter your email or ID"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password"
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                <button type="submit" disabled={isLoading}>
                    {isLoading ? (
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                            <i className="fas fa-spinner fa-spin"></i> Signing in...
                        </span>
                    ) : 'Sign In'}
                </button>
            </form>

            <div style={{
                background: 'rgba(79, 70, 229, 0.08)',
                border: '1px solid rgba(79, 70, 229, 0.2)',
                borderRadius: '0.5rem',
                padding: '0.75rem 1rem',
                margin: '1rem 0',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
            }}>
                <strong style={{ color: 'var(--primary)' }}>Demo Login:</strong><br />
                Email: <code>24cs096@nandhaenggg.org</code><br />
                Password: <code>student123</code>
            </div>

            <div className="form-footer">
                Don't have an account? <Link to="/student-signup">Sign up here</Link>
            </div>
        </div>
    );
};

export default StudentLogin;
