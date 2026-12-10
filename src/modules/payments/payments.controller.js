const service = require('./payments.service');
async function createPayment(req,res) {
    try {
        const data = await service.createPayment(req.session.user.UserID, req.body);
        res.status(201).json({ success:true, message:'Simulated payment recorded.', data });
    } catch (err) {
        const status = err.statusCode === 400 || err.number === 50022 ? 400 : err.number === 50020 ? 404 : [50021,50023,2601,2627].includes(err.number) ? 409 : 500;
        if (status === 500) console.error(err);
        res.status(status).json({ success:false, error: status === 500 ? 'Payment operation failed.' : status === 409 ? 'Payment or reference already exists.' : err.message });
    }
}
async function getMyPayments(req,res) {
    try {
        const user = req.session.user;
        const data = await service.listMyPayments(user.UserID, String(user.RoleName).trim().toLowerCase());
        res.json({ success:true, count:data.length, data });
    } catch(err) { console.error(err); res.status(500).json({ success:false, error:'Unable to retrieve payments.' }); }
}
module.exports = { createPayment, getMyPayments };
