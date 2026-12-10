const progressService = require('./progress.service');

async function updateProgress(req, res) {
    try {
        const data = await progressService.updateProgress(
            req.params.id, req.session.user.UserID, req.body?.progress
        );
        return res.status(200).json({ success: true, message: 'Progress saved.', data });
    } catch (err) {
        if (err.statusCode === 400) return res.status(400).json({ success: false, error: err.message });
        if (err.number === 50050) return res.status(404).json({ success: false, error: 'Assignment unavailable.' });
        console.error('Progress update failed:', err);
        return res.status(500).json({ success: false, error: 'Unable to save progress.' });
    }
}
module.exports = { updateProgress };
