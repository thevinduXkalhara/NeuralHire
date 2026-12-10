const assignmentsModel = require('./assignments.model');

const ALLOWED_STATUSES = ['In Progress', 'Submitted', 'Completed', 'Cancelled'];

async function getAssignments(req, res) {
    try {
        const assignments = await assignmentsModel.getAllAssignments();
        res.json({ success: true, data: assignments });
    } catch (err) {
        console.error('Error fetching assignments:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch assignments.' });
    }
}

async function getAssignment(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(400).json({ success: false, error: 'Invalid assignment ID.' });
        }

        const assignment = await assignmentsModel.getAssignmentById(id);
        if (!assignment) {
            return res.status(404).json({ success: false, error: 'Assignment not found.' });
        }

        res.json({ success: true, data: assignment });
    } catch (err) {
        console.error('Error fetching assignment:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch assignment.' });
    }
}

async function updateStatus(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        const { status } = req.body;

        if (isNaN(id)) {
            return res.status(400).json({ success: false, error: 'Invalid assignment ID.' });
        }

        if (!status || !ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                error: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`
            });
        }

        const updated = await assignmentsModel.updateAssignmentStatus(id, status);
        if (!updated) {
            return res.status(404).json({ success: false, error: 'Assignment not found.' });
        }

        res.json({ success: true, data: updated });
    } catch (err) {
        console.error('Error updating assignment status:', err);
        res.status(500).json({ success: false, error: 'Failed to update assignment status.' });
    }
}

module.exports = {
    getAssignments,
    getAssignment,
    updateStatus
};
