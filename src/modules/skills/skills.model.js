const { sql, poolPromise } = require('../../config/database');

async function getAllSkills() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT SkillID, SkillName, Description
        FROM dbo.Skills
        ORDER BY SkillName ASC
    `);
    return result.recordset;
}

async function createSkill(skillName, description) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('SkillName', sql.NVarChar(100), skillName)
        .input('Description', sql.NVarChar(500), description)
        .query(`
            INSERT INTO dbo.Skills (SkillName, Description)
            OUTPUT INSERTED.SkillID, INSERTED.SkillName, INSERTED.Description
            VALUES (@SkillName, @Description)
        `);
    return result.recordset[0];
}

module.exports = { getAllSkills, createSkill };
