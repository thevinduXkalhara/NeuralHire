const { sql, poolPromise } = require('../../config/database');

async function getAllServices() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT ServiceID, ServiceName, Description
        FROM dbo.Services
        ORDER BY ServiceName ASC
    `);
    return result.recordset;
}

async function createService(serviceName, description) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('ServiceName', sql.NVarChar(100), serviceName)
        .input('Description', sql.NVarChar(500), description)
        .query(`
            INSERT INTO dbo.Services (ServiceName, Description)
            OUTPUT INSERTED.ServiceID, INSERTED.ServiceName, INSERTED.Description
            VALUES (@ServiceName, @Description)
        `);
    return result.recordset[0];
}

module.exports = { getAllServices, createService };
