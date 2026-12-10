const express = require('express');

const router = express.Router();

const assignmentsController = require('./assignments.controller');

const { requireApiAuth } =
    require('../../middleware/auth.middleware');

const { requireApiRole } =
    require('../../middleware/role.middleware');


// Require authentication for all assignment APIs

router.use(requireApiAuth);


// Retrieve assignments

router.get(
    '/',
    requireApiRole('client', 'freelancer'),
    assignmentsController.getAssignments
);


// Retrieve own assignments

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


// Existing status endpoint

router.patch(
    '/:id/status',
    requireApiRole('client'),
    assignmentsController.updateStatus
);


module.exports = router;