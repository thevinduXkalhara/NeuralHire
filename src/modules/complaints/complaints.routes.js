const express = require('express');
const router = express.Router();
const complaintsController = require('./complaints.controller');

router.get('/', complaintsController.getComplaints);
router.get('/user/:userId', complaintsController.getUserComplaints);
router.post('/', complaintsController.addComplaint);
router.patch('/:id/status', complaintsController.updateStatus);

module.exports = router;
