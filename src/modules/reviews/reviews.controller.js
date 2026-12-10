const reviewsModel = require('./reviews.model');

async function getReviews(req, res) {
    try {
        const reviews = await reviewsModel.getAllReviews();
        res.json({ success: true, data: reviews });
    } catch (err) {
        console.error('Error fetching reviews:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch reviews.' });
    }
}

async function getUserReviews(req, res) {
    try {
        const userId = parseInt(req.params.userId, 10);
        if (isNaN(userId)) {
            return res.status(400).json({ success: false, error: 'Invalid user ID.' });
        }

        const reviews = await reviewsModel.getReviewsByUser(userId);
        res.json({ success: true, data: reviews });
    } catch (err) {
        console.error('Error fetching user reviews:', err);
        res.status(500).json({ success: false, error: 'Failed to fetch user reviews.' });
    }
}

async function addReview(req, res) {
    try {
        const { projectId, reviewerId, revieweeId, rating, comment } = req.body;

        if (!projectId || !reviewerId || !revieweeId || !rating) {
            return res.status(400).json({
                success: false,
                error: 'projectId, reviewerId, revieweeId, and rating are required.'
            });
        }

        const numericRating = parseInt(rating, 10);
        if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
            return res.status(400).json({
                success: false,
                error: 'Rating must be between 1 and 5.'
            });
        }

        const review = await reviewsModel.createReview({
            projectId: parseInt(projectId, 10),
            reviewerId: parseInt(reviewerId, 10),
            revieweeId: parseInt(revieweeId, 10),
            rating: numericRating,
            comment: comment ? comment.trim() : ''
        });

        res.status(201).json({ success: true, data: review });
    } catch (err) {
        console.error('Error creating review:', err);
        res.status(500).json({ success: false, error: 'Failed to submit review.' });
    }
}

module.exports = {
    getReviews,
    getUserReviews,
    addReview
};
