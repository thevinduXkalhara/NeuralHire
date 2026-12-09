const express = require('express');
const router = express.Router();
const skillsController = require('./skills.controller');

router.get('/', skillsController.getSkills);
router.post('/', skillsController.postSkill);

module.exports = router;
