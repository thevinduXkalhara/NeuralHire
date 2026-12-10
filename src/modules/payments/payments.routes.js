const router = require('express').Router();
const { requireApiAuth } = require('../../middleware/auth.middleware');
const { requireApiRole } = require('../../middleware/role.middleware');
const controller = require('./payments.controller');
router.use(requireApiAuth);
router.get('/', requireApiRole('client','freelancer'), controller.getMyPayments);
router.get('/my-payments', requireApiRole('client','freelancer'), controller.getMyPayments);
router.post('/', requireApiRole('client'), controller.createPayment);
module.exports = router;
