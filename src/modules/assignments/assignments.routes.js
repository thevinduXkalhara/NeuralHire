const express = require('express');
const router = express.Router();
const assignmentsController = require('./assignments.controller');

router.get('/', assignmentsController.getAssignments);
router.get('/:id', assignmentsController.getAssignment);
router.patch('/:id/status', assignmentsController.updateStatus);

module.exports = router;
