const express = require('express');
const router = express.Router();

const assignmentsController = require('./assignments.controller');

const { requireApiAuth } =
    require('../../middleware/auth.middleware');

const { requireApiRole } =
    require('../../middleware/role.middleware');

router.use(requireApiAuth);

// Retrieve own assignments

router.get(
    '/',
    requireApiRole('client', 'freelancer'),
    assignmentsController.getAssignments
);

router.get(
    '/my-assignments',
    requireApiRole('client', 'freelancer'),
    assignmentsController.getAssignments
);

// Retrieve individual assignment

router.get(
    '/:id',
    requireApiRole('client', 'freelancer'),
    assignmentsController.getAssignment
);

// Complete assignment

router.patch(
    '/:id/complete',
    requireApiRole('client'),
    assignmentsController.completeAssignment
);

// Update assignment status

router.patch(
    '/:id/status',
    requireApiRole('client'),
    assignmentsController.updateStatus
);

module.exports = router;