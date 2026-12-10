const assignmentsModel = require('./assignments.model');


// Create validation errors

function createError(message, statusCode) {

    const err = new Error(message);

    err.statusCode = statusCode;

    return err;
}


// Validate assignment ID

function validateId(value) {

    const id = Number(value);

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        throw createError('Invalid assignment ID.', 400);
    }

    return id;
}


// Retrieve user's assignments

async function listMyAssignments(userId, role) {

    return await assignmentsModel.getMyAssignments(
        userId,
        role
    );
}


// Retrieve individual assignment

async function getAssignment(assignmentId, userId, role) {

    const id = validateId(assignmentId);

    const assignments =
        await assignmentsModel.getMyAssignments(
            userId,
            role,
            id
        );

    if (assignments.length === 0) {
        throw createError('Assignment not found.', 404);
    }

    return assignments[0];
}


// Complete assignment

async function completeAssignment(assignmentId, userId) {

    const id = validateId(assignmentId);

    return await assignmentsModel.completeAssignment(
        id,
        userId
    );
}


module.exports = {
    listMyAssignments,
    getAssignment,
    completeAssignment
};