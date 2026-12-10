const reviewsModel = require('./reviews.model');


function createError(message, statusCode) {

    const err = new Error(message);
    err.statusCode = statusCode;

    return err;
}


// Retrieve personal reviews

async function listMyReviews(userId) {

    return await reviewsModel.getMyReviews(userId);
}


// Submit review

async function submitReview(userId, role, data) {

    const {
        assignmentId,
        rating,
        comment
    } = data || {};

    const id = Number(assignmentId);
    const score = Number(rating);

    if (
        !['number', 'string'].includes(typeof assignmentId) ||
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        throw createError('Invalid assignment ID.', 400);
    }

    if (
        !['number', 'string'].includes(typeof rating) ||
        !Number.isInteger(score) ||
        score < 1 ||
        score > 5
    ) {
        throw createError(
            'Rating must be between 1 and 5.',
            400
        );
    }

    if (
        typeof comment !== 'string' ||
        !comment.trim() ||
        comment.length > 1000
    ) {
        throw createError('Invalid review comment.', 400);
    }

    return await reviewsModel.createReview({

        assignmentId: id,

        reviewerId: userId,

        role: role,

        rating: score,

        comment: comment.trim()

    });
}


module.exports = {
    listMyReviews,
    submitReview
};