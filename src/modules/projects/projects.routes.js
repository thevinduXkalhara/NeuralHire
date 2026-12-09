const express = require('express');
const router = express.Router();
const projectsController = require('./projects.controller');

router.get('/', projectsController.getProjects);
router.post('/', projectsController.postProject);

module.exports = router;
