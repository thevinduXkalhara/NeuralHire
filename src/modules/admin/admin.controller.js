const adminModel = require('./admin.model');

async function getStats(req, res) {
    try {
        const stats = await adminModel.getDashboardStats();
        res.json({ success: true, data: stats });
    } catch (err) {
        console.error('Error fetching admin stats:', err);
        res.status(500).json({ success: false, error: 'Failed to load dashboard statistics.' });
    }
}

async function getUsers(req, res) {
    try {
        const users = await adminModel.getAllUsers();
        res.json({ success: true, data: users });
    } catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch users.' });
    }
}

async function deleteUser(req, res) {
    try {
        const userId = parseInt(req.params.id, 10);
        if (isNaN(userId)) {
            return res.status(400).json({ success: false, error: 'Invalid user ID.' });
        }

        const deleted = await adminModel.deleteUserById(userId);
        if (!deleted) {
            return res.status(404).json({ success: false, error: 'User not found.' });
        }

        res.json({ success: true, data: deleted });
    } catch (err) {
        console.error('Error deleting user:', err);
        res.status(500).json({
            success: false,
            error: 'Could not delete user. They may have linked projects or proposals.'
        });
    }
}

module.exports = {
    getStats,
    getUsers,
    deleteUser
};
