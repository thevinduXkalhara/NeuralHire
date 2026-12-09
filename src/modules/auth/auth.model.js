const { sql, poolPromise } = require('../../config/database');

async function findUserByEmail(email) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('Email', sql.NVarChar(254), email)
        .query(`
            SELECT 
                u.UserID, u.FullName, u.Email, u.PasswordHash, u.RoleID, r.RoleName, u.IsActive
            FROM dbo.Users u
            JOIN dbo.[Role] r ON u.RoleID = r.RoleID
            WHERE u.Email = @Email
        `);
    return result.recordset[0] || null;
}

async function getRoleByName(roleName) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('RoleName', sql.NVarChar(30), roleName)
        .query(`SELECT RoleID, RoleName FROM dbo.[Role] WHERE RoleName = @RoleName`);
    return result.recordset[0] || null;
}

async function createUserWithProfile({ fullName, email, passwordHash, roleId, roleName }) {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        
        const userResult = await new sql.Request(transaction)
            .input('FullName', sql.NVarChar(100), fullName)
            .input('Email', sql.NVarChar(254), email)
            .input('PasswordHash', sql.NVarChar(254), passwordHash)
            .input('RoleID', sql.Int, roleId)
            .query(`
                INSERT INTO dbo.Users (FullName, Email, PasswordHash, RoleID)
                OUTPUT INSERTED.UserID, INSERTED.FullName, INSERTED.Email, INSERTED.RoleID, INSERTED.CreatedAt
                VALUES (@FullName, @Email, @PasswordHash, @RoleID)
            `);

        const newUser = userResult.recordset[0];

        if (roleName.toLowerCase() === 'client') {
            await new sql.Request(transaction)
                .input('UserID', sql.Int, newUser.UserID)
                .query(`INSERT INTO dbo.Clients (UserID) VALUES (@UserID)`);
        } else if (roleName.toLowerCase() === 'freelancer') {
            await new sql.Request(transaction)
                .input('UserID', sql.Int, newUser.UserID)
                .input('ProfessionalTitle', sql.NVarChar(100), 'AI Specialist')
                .input('HourlyRate', sql.Decimal(10, 2), 0.00)
                .query(`
                    INSERT INTO dbo.Freelancers (UserID, ProfessionalTitle, HourlyRate)
                    VALUES (@UserID, @ProfessionalTitle, @HourlyRate)
                `);
        }

        await transaction.commit();
        return { ...newUser, RoleName: roleName };
    } catch (err) {
        await transaction.rollback();
        throw err;
    }
}

module.exports = { findUserByEmail, getRoleByName, createUserWithProfile };
