const reviewsService = require('./reviews.service');


// Retrieve personal reviews

async function getMyReviews(req, res) {

    try {

        const reviews =
            await reviewsService.listMyReviews(
                req.session.user.UserID
            );

        return res.status(200).json({

            success: true,

            count: reviews.length,

            data: reviews

        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            error: 'Unable to retrieve reviews.'
        });
    }
}


// Submit review

async function addReview(req, res) {

    try {

        const user = req.session.user;

        const role = user.RoleName.trim().toLowerCase();

        const review =
            await reviewsService.submitReview(
                user.UserID,
                role,
                req.body
            );

        return res.status(201).json({

            success: true,

            message: 'Review submitted successfully.',

            data: review

        });

    } catch (err) {

        if (err.statusCode === 400) {

            return res.status(400).json({
                success: false,
                error: err.message
            });
        }

        if (err.number === 50040) {

            return res.status(403).json({
                success: false,
                error: 'Review not permitted.'
            });
        }

        if ([50041, 2601, 2627].includes(err.number)) {

            return res.status(409).json({
                success: false,
                error: 'Review already submitted.'
            });
        }

        if (err.number === 50042) {

        return res.status(409).json({
        success: false,
        error: 'Full payment is required before submitting a review.'
        });

        }

        console.error(err);

        return res.status(500).json({
            success: false,
            error: 'Unable to submit review.'
        });
    }
}


module.exports = {
    getMyReviews,
    addReview
};