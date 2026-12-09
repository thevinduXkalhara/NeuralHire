const express = require('express');
const router = express.Router();
const proposalsController = require('./proposals.controller');

router.get('/', proposalsController.getProposals);
router.post('/', proposalsController.createProposal);

module.exports = router;
