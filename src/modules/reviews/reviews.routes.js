const express = require('express');

const router = express.Router();

const reviewsController = require('./reviews.controller');

const { requireApiAuth } =
    require('../../middleware/auth.middleware');

const { requireApiRole } =
    require('../../middleware/role.middleware');


// Protect review endpoints

router.use(requireApiAuth);

router.use(requireApiRole('client', 'freelancer'));


// Retrieve personal reviews

router.get(
    '/',
    reviewsController.getMyReviews
);


// Management page endpoint

router.get(
    '/my-reviews',
    reviewsController.getMyReviews
);


// Submit review

router.post(
    '/',
    reviewsController.addReview
);


module.exports = router;