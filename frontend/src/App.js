import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Welcome from './pages/Welcome';
import StaffSelection from './pages/StaffSelection';
import FacultyLogin from './pages/FacultyLogin';
import HodLogin from './pages/HodLogin';
import StudentLogin from './pages/StudentLogin';
import StudentDashboard from './pages/StudentDashboard';
import StaffDashboard from './pages/StaffDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import HodDashboard from './pages/HodDashboard';
import StudentSignup from './pages/StudentSignup';
import StaffSignup from './pages/StaffSignup';
import LeaveApplication from './pages/LeaveApplication';
import ODApplication from './pages/ODApplication';

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Welcome />} />
                    <Route path="/staff" element={<StaffSelection />} />
                    <Route path="/faculty-login" element={<FacultyLogin />} />
                    <Route path="/hod-login" element={<HodLogin />} />
                    <Route path="/student-login" element={<StudentLogin />} />
                    <Route path="/student-signup" element={<StudentSignup />} />
                    <Route path="/staff-signup" element={<StaffSignup />} />
                    <Route path="/student-dashboard" element={
                        <PrivateRoute roles={['student']}>
                            <StudentDashboard />
                        </PrivateRoute>
                    } />
                    <Route path="/staff-dashboard" element={
                        <PrivateRoute roles={['faculty', 'hod']}>
                            <StaffDashboard />
                        </PrivateRoute>
                    } />
                    <Route path="/faculty-dashboard" element={
                        <PrivateRoute roles={['faculty']}>
                            <FacultyDashboard />
                        </PrivateRoute>
                    } />
                    <Route path="/hod-dashboard" element={
                        <PrivateRoute roles={['hod']}>
                            <HodDashboard />
                        </PrivateRoute>
                    } />
                    <Route path="/apply-leave" element={
                        <PrivateRoute roles={['student', 'faculty']}>
                            <LeaveApplication />
                        </PrivateRoute>
                    } />
                    <Route path="/apply-od" element={
                        <PrivateRoute roles={['student']}>
                            <ODApplication />
                        </PrivateRoute>
                    } />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
