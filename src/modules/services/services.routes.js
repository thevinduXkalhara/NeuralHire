const express = require('express');
const router = express.Router();
const servicesController = require('./services.controller');

router.get('/', servicesController.getServices);
router.post('/', servicesController.postService);

module.exports = router;
