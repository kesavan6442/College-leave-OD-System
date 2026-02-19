import db from './api';

const leaveService = {
    // ── Submit a leave request ──
    applyLeave: (data) => {
        const user = db.getCurrentUser();
        if (!user) return { success: false, message: 'You must be logged in.' };

        const request = db.addRequest({
            studentName: user.name,
            studentEmail: user.email,
            registerNo: user.registerNo || user.email,
            type: data.leaveType === 'sick' ? 'Sick Leave'
                : data.leaveType === 'personal' ? 'Personal Leave'
                    : 'Emergency Leave',
            leaveType: data.leaveType,
            fromDate: data.fromDate,
            toDate: data.toDate,
            reason: data.reason,
        });

        db.addNotification({
            userId: user.id,
            message: `Your ${request.type} request from ${data.fromDate} to ${data.toDate} has been submitted.`,
            type: 'info',
        });

        return { success: true, request };
    },

    // ── Get all leave requests for current student ──
    getMyRequests: () => {
        const user = db.getCurrentUser();
        if (!user) return [];
        return db.getRequestsByStudent(user.email).sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    },

    // ── Get leave stats for current student ──
    getMyStats: () => {
        const user = db.getCurrentUser();
        if (!user) return { balance: 12, approved: 0, pending: 0, rejected: 0 };
        const requests = db.getRequestsByStudent(user.email);
        const approved = requests.filter((r) => r.status === 'approved').length;
        const pending = requests.filter((r) => r.status === 'pending').length;
        const rejected = requests.filter((r) => r.status === 'rejected').length;
        return {
            balance: (user.leaveBalance || 12) - approved,
            approved,
            pending,
            rejected,
        };
    },

    // ── Faculty: get pending requests ──
    getPendingForFaculty: () => {
        return db.getPendingFacultyRequests().sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    },

    // ── Faculty: approve/reject request ──
    facultyAction: (requestId, action) => {
        const request = db.updateRequest(requestId, {
            facultyStatus: action, // 'approved' or 'rejected'
        });
        if (request) {
            db.addNotification({
                userId: request.studentEmail,
                message: `Your ${request.type} request has been ${action} by faculty.`,
                type: action === 'approved' ? 'success' : 'error',
            });
        }
        return request;
    },

    // ── HOD: get pending requests (faculty-approved) ──
    getPendingForHod: () => {
        return db.getPendingHodRequests().sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    },

    // ── HOD: approve/reject request ──
    hodAction: (requestId, action) => {
        const request = db.updateRequest(requestId, {
            hodStatus: action, // 'approved' or 'rejected'
        });
        if (request) {
            db.addNotification({
                userId: request.studentEmail,
                message: `Your ${request.type} request has been ${action} by HOD.`,
                type: action === 'approved' ? 'success' : 'error',
            });
        }
        return request;
    },

    // ── Get all requests (for admin/reports) ──
    getAllRequests: () => {
        return db.getRequests().sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    },

    // ── Delete a request (only if pending) ──
    deleteRequest: (requestId) => {
        db.deleteRequest(requestId);
        return { success: true };
    },
};

export default leaveService;
