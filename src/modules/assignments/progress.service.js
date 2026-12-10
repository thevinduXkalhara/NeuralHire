const progressModel = require('./progress.model');

async function updateProgress(assignmentId, userId, progress) {
    const id = Number(assignmentId);
    if (!/^\d+$/.test(String(assignmentId)) || !Number.isInteger(id) ||
        id < 1 || id > 2147483647 || typeof progress !== 'number' ||
        !Number.isInteger(progress) || progress < 0 || progress > 100) {
        const err = new Error('Enter a valid assignment ID and a whole percentage from 0 to 100.');
        err.statusCode = 400;
        throw err;
    }
    return progressModel.updateProgress(id, userId, progress);
}
module.exports = { updateProgress };
