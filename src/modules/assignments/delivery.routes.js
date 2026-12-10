const router = require('express').Router();
const { requireApiAuth } = require('../../middleware/auth.middleware');
const { requireApiRole } = require('../../middleware/role.middleware');
const controller = require('./delivery.controller');
router.post('/:id/delivery', requireApiAuth, requireApiRole('freelancer'), controller.submitDelivery);
router.patch('/:id/revision', requireApiAuth, requireApiRole('client'), controller.requestRevision);
module.exports = router;
