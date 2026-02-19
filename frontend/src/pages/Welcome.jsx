import React from 'react';
import { Link } from 'react-router-dom';

const Welcome = () => {
    return (
        <div className="container">
            <h1>College Leave System</h1>
            <p className="subtitle">Select your role to continue to the portal</p>
            <div className="cards">
                <Link to="/student-login" className="card">
                    <i className="fas fa-user-graduate"></i>
                    <h2>Student</h2>
                    <span>Portal for student leave requests</span>
                </Link>
                <Link to="/staff" className="card">
                    <i className="fas fa-users-gear"></i>
                    <h2>Staff</h2>
                    <span>Faculty & Administration access</span>
                </Link>
            </div>
        </div>
    );
};

export default Welcome;
