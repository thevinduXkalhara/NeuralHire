const { sql, poolPromise } = require('../../config/database');

async function getAllAssignments() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT 
            a.AssignmentID,
            a.ProjectID,
            a.FreelancerID,
            a.ProposalID,
            a.AssignedDate,
            a.Status,
            p.Title AS ProjectTitle,
            p.Budget AS ProjectBudget,
            p.Deadline,
            p.Status AS ProjectStatus,
            c.UserID AS ClientUserID,
            cu.FullName AS ClientName,
            f.UserID AS FreelancerUserID,
            fu.FullName AS FreelancerName
        FROM dbo.Assignments a
        JOIN dbo.Projects p ON a.ProjectID = p.ProjectID
        JOIN dbo.Clients c ON p.ClientID = c.ClientID
        JOIN dbo.Users cu ON c.UserID = cu.UserID
        JOIN dbo.Freelancers f ON a.FreelancerID = f.FreelancerID
        JOIN dbo.Users fu ON f.UserID = fu.UserID
        ORDER BY a.AssignedDate DESC
    `);
    return result.recordset;
}

async function getAssignmentById(assignmentId) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('AssignmentID', sql.Int, assignmentId)
        .query(`
            SELECT 
                a.AssignmentID,
                a.ProjectID,
                a.FreelancerID,
                a.ProposalID,
                a.AssignedDate,
                a.Status,
                p.Title AS ProjectTitle,
                p.Budget AS ProjectBudget,
                p.Deadline,
                p.Status AS ProjectStatus,
                c.UserID AS ClientUserID,
                cu.FullName AS ClientName,
                f.UserID AS FreelancerUserID,
                fu.FullName AS FreelancerName
            FROM dbo.Assignments a
            JOIN dbo.Projects p ON a.ProjectID = p.ProjectID
            JOIN dbo.Clients c ON p.ClientID = c.ClientID
            JOIN dbo.Users cu ON c.UserID = cu.UserID
            JOIN dbo.Freelancers f ON a.FreelancerID = f.FreelancerID
            JOIN dbo.Users fu ON f.UserID = fu.UserID
            WHERE a.AssignmentID = @AssignmentID
        `);
    return result.recordset[0] || null;
}

async function updateAssignmentStatus(assignmentId, status) {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        const updated = await new sql.Request(transaction)
            .input('AssignmentID', sql.Int, assignmentId)
            .input('Status', sql.NVarChar(50), status)
            .query(`
                UPDATE dbo.Assignments
                SET Status = @Status
                OUTPUT INSERTED.*
                WHERE AssignmentID = @AssignmentID
            `);

        const assignment = updated.recordset[0];
        if (!assignment) {
            await transaction.rollback();
            return null;
        }

        // Sync project status when an assignment is marked Completed
        if (status.toLowerCase() === 'completed') {
            await new sql.Request(transaction)
                .input('ProjectID', sql.Int, assignment.ProjectID)
                .query(`
                    UPDATE dbo.Projects
                    SET Status = 'Completed'
                    WHERE ProjectID = @ProjectID
                `);
        }

        await transaction.commit();
        return assignment;
    } catch (err) {
        await transaction.rollback();
        throw err;
    }
}

module.exports = {
    getAllAssignments,
    getAssignmentById,
    updateAssignmentStatus
};
