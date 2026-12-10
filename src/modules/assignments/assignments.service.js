const assignmentsModel = require('./assignments.model');

function validateId(value) {
    const id = Number(value);
    if (!['number', 'string'].includes(typeof value) ||
        !Number.isInteger(id) || id <= 0 || id > 2147483647) {
        const err = new Error('Invalid assignment ID.');
        err.statusCode = 400;
        throw err;
    }
    return id;
}

async function listMyAssignments(userId, role) {
    return assignmentsModel.getMyAssignments(userId, role);
}

async function getAssignment(assignmentId, userId, role) {
    const records = await assignmentsModel.getMyAssignments(
        userId, role, validateId(assignmentId)
    );
    if (!records.length) {
        const err = new Error('Assignment not found.');
        err.statusCode = 404;
        throw err;
    }
    return records[0];
}

async function completeAssignment(assignmentId, userId) {
    return assignmentsModel.completeAssignment(validateId(assignmentId), userId);
}

module.exports = { listMyAssignments, getAssignment, completeAssignment };
