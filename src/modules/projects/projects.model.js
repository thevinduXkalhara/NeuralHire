const { sql, poolPromise } = require('../../config/database');

async function getAllProjects() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT 
            p.ProjectID,
            p.Title,
            p.Description,
            p.Budget,
            p.Deadline,
            p.Status,
            p.CreatedAt,
            s.ServiceID,
            s.ServiceName,
            c.ClientID,
            c.UserID AS ClientUserID,
            u.FullName AS ClientName
        FROM dbo.Projects p
        JOIN dbo.Services s ON p.ServiceID = s.ServiceID
        JOIN dbo.Clients c ON p.ClientID = c.ClientID
        JOIN dbo.Users u ON c.UserID = u.UserID
        ORDER BY p.CreatedAt DESC
    `);
    return result.recordset;
}

async function getProjectById(projectId) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('ProjectID', sql.Int, projectId)
        .query(`
            SELECT 
                p.ProjectID,
                p.Title,
                p.Description,
                p.Budget,
                p.Deadline,
                p.Status,
                p.CreatedAt,
                s.ServiceID,
                s.ServiceName,
                c.ClientID,
                c.UserID AS ClientUserID,
                u.FullName AS ClientName
            FROM dbo.Projects p
            JOIN dbo.Services s ON p.ServiceID = s.ServiceID
            JOIN dbo.Clients c ON p.ClientID = c.ClientID
            JOIN dbo.Users u ON c.UserID = u.UserID
            WHERE p.ProjectID = @ProjectID
        `);
    return result.recordset[0] || null;
}

async function createProject({ clientId, serviceId, title, description, budget, deadline }) {
    const pool = await poolPromise;

    const clientCheck = await pool.request()
        .input('Id', sql.Int, clientId)
        .query(`
            SELECT ClientID FROM dbo.Clients
            WHERE ClientID = @Id OR UserID = @Id
        `);

    let actualClientId;
    if (clientCheck.recordset.length > 0) {
        actualClientId = clientCheck.recordset[0].ClientID;
    } else {
        const newClient = await pool.request()
            .input('UserID', sql.Int, clientId)
            .query(`
                INSERT INTO dbo.Clients (UserID)
                OUTPUT INSERTED.ClientID
                VALUES (@UserID)
            `);
        actualClientId = newClient.recordset[0].ClientID;
    }

    const result = await pool.request()
        .input('ClientID', sql.Int, actualClientId)
        .input('ServiceID', sql.Int, serviceId)
        .input('Title', sql.NVarChar(150), title)
        .input('Description', sql.NVarChar(sql.MAX), description)
        .input('Budget', sql.Decimal(12, 2), budget)
        .input('Deadline', sql.Date, deadline)
        .query(`
            INSERT INTO dbo.Projects (ClientID, ServiceID, Title, Description, Budget, Deadline)
            OUTPUT INSERTED.*
            VALUES (@ClientID, @ServiceID, @Title, @Description, @Budget, @Deadline)
        `);

    return result.recordset[0];
}

module.exports = { getAllProjects, getProjectById, createProject };
