const complaintsModel = require('./complaints.model');

const ALLOWED_STATUSES = ['Open', 'Under Review', 'Resolved', 'Dismissed'];

async function getComplaints(req, res) {
    try {
        const complaints = await complaintsModel.getAllComplaints();
        res.json({ success: true, data: complaints });
    } catch (err) {
        console.error('Error fetching complaints:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch complaints.' });
    }
}

async function getUserComplaints(req, res) {
    try {
        const userId = parseInt(req.params.userId, 10);
        if (isNaN(userId)) {
            return res.status(400).json({ success: false, error: 'Invalid user ID.' });
        }

        const complaints = await complaintsModel.getComplaintsByUser(userId);
        res.json({ success: true, data: complaints });
    } catch (err) {
        console.error('Error fetching user complaints:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch user complaints.' });
    }
}

async function addComplaint(req, res) {
    try {
        const { projectId, complainantId, againstUserId, subject, description } = req.body;

        if (!complainantId || !subject || !description) {
            return res.status(400).json({
                success: false,
                error: 'complainantId, subject, and description are required.'
            });
        }

        const complaint = await complaintsModel.createComplaint({
            projectId: projectId ? parseInt(projectId, 10) : null,
            complainantId: parseInt(complainantId, 10),
            againstUserId: againstUserId ? parseInt(againstUserId, 10) : null,
            subject: subject.trim(),
            description: description.trim()
        });

        res.status(201).json({ success: true, data: complaint });
    } catch (err) {
        console.error('Error submitting complaint:', err);
        res.status(500).json({ success: false, error: 'Failed to submit complaint.' });
    }
}

async function updateStatus(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        const { status } = req.body;

        if (isNaN(id)) {
            return res.status(400).json({ success: false, error: 'Invalid complaint ID.' });
        }

        if (!status || !ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                error: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`
            });
        }

        const updated = await complaintsModel.updateComplaintStatus(id, status);
        if (!updated) {
            return res.status(404).json({ success: false, error: 'Complaint not found.' });
        }

        res.json({ success: true, data: updated });
    } catch (err) {
        console.error('Error updating complaint status:', err);
        res.status(500).json({ success: false, error: 'Failed to update complaint status.' });
    }
}

module.exports = {
    getComplaints,
    getUserComplaints,
    addComplaint,
    updateStatus
};
