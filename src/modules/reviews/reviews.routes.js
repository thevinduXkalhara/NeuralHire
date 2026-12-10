const express = require('express');
const router = express.Router();
const reviewsController = require('./reviews.controller');

router.get('/', reviewsController.getReviews);
router.get('/user/:userId', reviewsController.getUserReviews);
router.post('/', reviewsController.addReview);

module.exports = router;
