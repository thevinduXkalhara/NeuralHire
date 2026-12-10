const service = require('./delivery.service');
function action(fn, message) {
    return async (req, res) => {
        try {
            await fn(req.params.id, req.session.user.UserID, req.body);
            res.json({ success: true, message });
        } catch (err) {
            if (err.statusCode === 400) return res.status(400).json({ success: false, error: err.message });
            if (err.number === 50060) return res.status(409).json({ success: false, error: 'Assignment unavailable for this action.' });
            console.error(err);
            res.status(500).json({ success: false, error: 'Delivery operation failed.' });
        }
    };
}
module.exports = {
    submitDelivery: action(service.submitDelivery, 'Work submitted for approval.'),
    requestRevision: action(service.requestRevision, 'Revision requested.')
};
