import db from './api';

const authService = {
    // ── Student Login ──
    studentLogin: (email, password) => {
        const user = db.getUserByEmail(email);
        if (!user) return { success: false, message: 'Account not found. Please sign up first.' };
        if (user.role !== 'student') return { success: false, message: 'This is not a student account.' };
        if (user.password !== password) return { success: false, message: 'Incorrect password.' };
        db.setCurrentUser(user);
        return { success: true, user };
    },

    // ── Faculty Login ──
    facultyLogin: (email, password) => {
        const user = db.getUserByEmail(email);
        if (!user) return { success: false, message: 'Account not found. Please sign up first.' };
        if (user.role !== 'faculty') return { success: false, message: 'This is not a faculty account.' };
        if (user.password !== password) return { success: false, message: 'Incorrect password.' };
        db.setCurrentUser(user);
        localStorage.setItem('facultyName', user.name);
        localStorage.setItem('facultyEmail', user.email);
        localStorage.setItem('facultySubject', user.subject || '');
        return { success: true, user };
    },

    // ── HOD Login ──
    hodLogin: (email, password) => {
        const user = db.getUserByEmail(email);
        if (!user) return { success: false, message: 'Account not found. Please sign up first.' };
        if (user.role !== 'hod') return { success: false, message: 'This is not an HOD account.' };
        if (user.password !== password) return { success: false, message: 'Incorrect password.' };
        db.setCurrentUser(user);
        return { success: true, user };
    },

    // ── Student Signup ──
    studentSignup: (data) => {
        const existing = db.getUserByEmail(data.email);
        if (existing) return { success: false, message: 'An account with this email already exists.' };
        if (data.password !== data.confirmPassword) return { success: false, message: 'Passwords do not match.' };
        const newUser = db.addUser({
            name: data.name,
            email: data.email,
            password: data.password,
            role: 'student',
            registerNo: data.registerNo,
            department: data.department,
            year: data.year,
            phone: data.phone,
            parentPhone: data.parentPhone,
            accommodation: data.accommodation,
            guardianName: data.guardianName || '',
            guardianPhone: data.guardianPhone || '',
            leaveBalance: 12,
        });
        db.setCurrentUser(newUser);
        return { success: true, user: newUser };
    },

    // ── Staff Signup ──
    staffSignup: (data) => {
        const existing = db.getUserByEmail(data.email);
        if (existing) return { success: false, message: 'An account with this email already exists.' };
        if (data.password !== data.confirmPassword) return { success: false, message: 'Passwords do not match.' };
        const newUser = db.addUser({
            name: data.name,
            email: data.email,
            password: data.password,
            role: 'faculty',
            department: data.department,
            subject: data.subject,
            proctees: [],
            students: [],
        });
        db.setCurrentUser(newUser);
        localStorage.setItem('facultyName', newUser.name);
        localStorage.setItem('facultyEmail', newUser.email);
        localStorage.setItem('facultySubject', newUser.subject || '');
        return { success: true, user: newUser };
    },

    // ── Logout ──
    logout: () => {
        db.clearCurrentUser();
        localStorage.removeItem('facultyName');
        localStorage.removeItem('facultyEmail');
        localStorage.removeItem('facultySubject');
    },

    // ── Get Current User ──
    getCurrentUser: () => db.getCurrentUser(),

    // ── Check if logged in ──
    isLoggedIn: () => !!db.getCurrentUser(),
};

export default authService;
