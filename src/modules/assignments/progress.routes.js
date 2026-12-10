const express = require('express');
const router = express.Router();
const { requireApiAuth } = require('../../middleware/auth.middleware');
const { requireApiRole } = require('../../middleware/role.middleware');
const progressController = require('./progress.controller');

router.patch('/:id/progress', requireApiAuth, requireApiRole('freelancer'), progressController.updateProgress);
module.exports = router;
