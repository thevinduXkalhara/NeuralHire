const { sql, poolPromise } = require('../../config/database');

async function getAllComplaints() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT 
            c.ComplaintID,
            c.ProjectID,
            c.ComplainantID,
            c.AgainstUserID,
            c.Subject,
            c.Description,
            c.Status,
            c.CreatedAt,
            p.Title AS ProjectTitle,
            u1.FullName AS ComplainantName,
            u2.FullName AS AgainstUserName
        FROM dbo.Complaints c
        LEFT JOIN dbo.Projects p ON c.ProjectID = p.ProjectID
        JOIN dbo.Users u1 ON c.ComplainantID = u1.UserID
        LEFT JOIN dbo.Users u2 ON c.AgainstUserID = u2.UserID
        ORDER BY c.CreatedAt DESC
    `);
    return result.recordset;
}

async function getComplaintsByUser(userId) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('UserID', sql.Int, userId)
        .query(`
            SELECT 
                c.ComplaintID,
                c.ProjectID,
                c.ComplainantID,
                c.AgainstUserID,
                c.Subject,
                c.Description,
                c.Status,
                c.CreatedAt,
                p.Title AS ProjectTitle,
                u2.FullName AS AgainstUserName
            FROM dbo.Complaints c
            LEFT JOIN dbo.Projects p ON c.ProjectID = p.ProjectID
            LEFT JOIN dbo.Users u2 ON c.AgainstUserID = u2.UserID
            WHERE c.ComplainantID = @UserID
            ORDER BY c.CreatedAt DESC
        `);
    return result.recordset;
}

async function createComplaint({ projectId, complainantId, againstUserId, subject, description }) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('ProjectID', sql.Int, projectId || null)
        .input('ComplainantID', sql.Int, complainantId)
        .input('AgainstUserID', sql.Int, againstUserId || null)
        .input('Subject', sql.NVarChar(150), subject)
        .input('Description', sql.NVarChar(sql.MAX), description)
        .query(`
            INSERT INTO dbo.Complaints (ProjectID, ComplainantID, AgainstUserID, Subject, Description)
            OUTPUT INSERTED.*
            VALUES (@ProjectID, @ComplainantID, @AgainstUserID, @Subject, @Description)
        `);
    return result.recordset[0];
}

async function updateComplaintStatus(complaintId, status) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('ComplaintID', sql.Int, complaintId)
        .input('Status', sql.NVarChar(50), status)
        .query(`
            UPDATE dbo.Complaints
            SET Status = @Status
            OUTPUT INSERTED.*
            WHERE ComplaintID = @ComplaintID
        `);
    return result.recordset[0] || null;
}

module.exports = {
    getAllComplaints,
    getComplaintsByUser,
    createComplaint,
    updateComplaintStatus
};
