import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
    return (
        <header style={{
            background: 'var(--card)',
            borderBottom: '1px solid var(--border)',
            padding: '0.75rem 2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
        }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                <i className="fas fa-graduation-cap" style={{ fontSize: '1.5rem', color: 'var(--primary)' }}></i>
                <span style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--fg)' }}>College Leave System</span>
            </Link>
        </header>
    );
};

export default Header;
