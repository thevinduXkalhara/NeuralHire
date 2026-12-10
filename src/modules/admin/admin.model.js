const { sql, poolPromise } = require('../../config/database');

async function getDashboardStats() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT
            (SELECT COUNT(*) FROM dbo.Users) AS TotalUsers,
            (SELECT COUNT(*) FROM dbo.Clients) AS TotalClients,
            (SELECT COUNT(*) FROM dbo.Freelancers) AS TotalFreelancers,
            (SELECT COUNT(*) FROM dbo.Projects) AS TotalProjects,
            (SELECT COUNT(*) FROM dbo.Projects WHERE Status = 'Open') AS OpenProjects,
            (SELECT COUNT(*) FROM dbo.Projects WHERE Status = 'Completed') AS CompletedProjects,
            (SELECT COUNT(*) FROM dbo.Proposals) AS TotalProposals,
            (SELECT COUNT(*) FROM dbo.Assignments) AS TotalAssignments,
            (SELECT COUNT(*) FROM dbo.Complaints WHERE Status = 'Open') AS OpenComplaints,
            (SELECT COUNT(*) FROM dbo.Reviews) AS TotalReviews
    `);
    return result.recordset[0];
}

async function getAllUsers() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT 
            u.UserID,
            u.FullName,
            u.Email,
            r.RoleName,
            u.CreatedAt
        FROM dbo.Users u
        LEFT JOIN dbo.Roles r ON u.RoleID = r.RoleID
        ORDER BY u.CreatedAt DESC
    `);
    return result.recordset;
}

async function deleteUserById(userId) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('UserID', sql.Int, userId)
        .query(`
            DELETE FROM dbo.Users
            OUTPUT DELETED.UserID, DELETED.FullName, DELETED.Email
            WHERE UserID = @UserID
        `);
    return result.recordset[0] || null;
}

module.exports = {
    getDashboardStats,
    getAllUsers,
    deleteUserById
};
