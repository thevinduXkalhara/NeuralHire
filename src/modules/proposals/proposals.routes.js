const express = require('express');
const router = express.Router();

const proposalsController = require('./proposals.controller');

const {
    requireApiAuth
} = require('../../middleware/auth.middleware');

const {
    requireApiRole
} = require('../../middleware/role.middleware');

router.get('/', proposalsController.getProposals);

router.post(
    '/',
    requireApiAuth,
    requireApiRole('freelancer'),
    proposalsController.createProposal
);

// Accept proposal
router.patch(
    '/:id/accept',
    requireApiAuth,
    requireApiRole('client'),
    proposalsController.acceptProposal
);

module.exports = router;