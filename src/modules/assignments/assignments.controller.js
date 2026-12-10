const assignmentsService = require('./assignments.service');


// Handle errors

function handleError(err, res) {

    if (err.number === 50030) {

        return res.status(404).json({
            success: false,
            error: 'Assignment unavailable.'
        });
    }

    if ([400, 403, 404, 409].includes(err.statusCode)) {

        return res.status(err.statusCode).json({
            success: false,
            error: err.message
        });
    }

    console.error(err);

    return res.status(500).json({
        success: false,
        error: 'Assignment operation failed.'
    });
}


// Retrieve assignments

async function getAssignments(req, res) {

    try {

        const user = req.session.user;

        const role = user.RoleName.trim().toLowerCase();

        const assignments =
            await assignmentsService.listMyAssignments(
                user.UserID,
                role
            );

        return res.json({

            success: true,

            count: assignments.length,

            data: assignments

        });

    } catch (err) {

        return handleError(err, res);
    }
}


// Retrieve individual assignment

async function getAssignment(req, res) {

    try {

        const user = req.session.user;

        const assignment =
            await assignmentsService.getAssignment(

                req.params.id,

                user.UserID,

                user.RoleName.trim().toLowerCase()

            );

        return res.json({
            success: true,
            data: assignment
        });

    } catch (err) {

        return handleError(err, res);
    }
}


// Complete assignment

async function completeAssignment(req, res) {

    try {

        const assignment =
            await assignmentsService.completeAssignment(

                req.params.id,

                req.session.user.UserID

            );

        return res.json({

            success: true,

            message: 'Assignment completed successfully.',

            data: assignment

        });

    } catch (err) {

        return handleError(err, res);
    }
}


// Support existing frontend status endpoint

async function updateStatus(req, res) {

    const { status } = req.body || {};

    if (status !== 'Completed') {

        return res.status(400).json({
            success: false,
            error: 'Only completion is currently supported.'
        });
    }

    return completeAssignment(req, res);
}


module.exports = {
    getAssignments,
    getAssignment,
    completeAssignment,
    updateStatus
};