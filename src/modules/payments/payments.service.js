const paymentsModel = require('./payments.model');


// Create payment

async function createPayment(userId, data) {

    const { assignmentId } = data || {};

    const id = Number(assignmentId);

    // Validate assignment ID

    if (
        !['number', 'string'].includes(typeof assignmentId) ||
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {

        const err = new Error('Invalid assignment ID.');

        err.statusCode = 400;

        throw err;
    }

    return await paymentsModel.createPayment(
        id,
        userId
    );
}


// Retrieve payment history

async function listMyPayments(userId, role) {

    return await paymentsModel.getMyPayments(
        userId,
        role
    );
}


module.exports = {
    createPayment,
    listMyPayments
};