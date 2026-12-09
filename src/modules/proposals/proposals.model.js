const { sql, poolPromise } = require('../../config/database');

async function getAllProposals() {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT 
            p.ProposalID,
            p.ProjectID,
            pr.Title AS ProjectTitle,
            p.FreelancerID,
            u.FullName AS FreelancerName,
            p.CoverLetter,
            p.ProposedAmount,
            p.ProposedAmount AS ProposedBudget,
            p.EstimatedDays,
            p.EstimatedDays AS DeliveryDays,
            p.Status,
            p.SubmittedAt
        FROM dbo.Proposals p
        JOIN dbo.Projects pr ON p.ProjectID = pr.ProjectID
        JOIN dbo.Freelancers f ON p.FreelancerID = f.FreelancerID
        JOIN dbo.Users u ON f.UserID = u.UserID
        ORDER BY p.SubmittedAt DESC
    `);
    return result.recordset;
}

async function getFreelancerIdByUserId(userId) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('UserID', sql.Int, userId)
        .query('SELECT FreelancerID FROM dbo.Freelancers WHERE UserID = @UserID');
    return result.recordset[0]?.FreelancerID || null;
}

async function createProposal({ projectId, freelancerId, coverLetter, proposedBudget, deliveryDays }) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('ProjectID', sql.Int, projectId)
        .input('FreelancerID', sql.Int, freelancerId)
        .input('CoverLetter', sql.NVarChar(sql.MAX), coverLetter)
        .input('ProposedAmount', sql.Decimal(12, 2), proposedBudget)
        .input('EstimatedDays', sql.Int, deliveryDays)
        .query(`
            INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, EstimatedDays, Status)
            OUTPUT INSERTED.*
            VALUES (@ProjectID, @FreelancerID, @CoverLetter, @ProposedAmount, @EstimatedDays, 'Pending')
        `);
    return result.recordset[0];
}

async function acceptProposal(proposalId) {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
        const req1 = new sql.Request(transaction);
        const propRes = await req1
            .input('ProposalID', sql.Int, proposalId)
            .query(`
                UPDATE dbo.Proposals
                SET Status = 'Accepted'
                OUTPUT INSERTED.*
                WHERE ProposalID = @ProposalID
            `);

        const accepted = propRes.recordset[0];
        if (!accepted) throw new Error('Proposal not found.');

        const req2 = new sql.Request(transaction);
        await req2
            .input('ProjectID', sql.Int, accepted.ProjectID)
            .input('ProposalID', sql.Int, proposalId)
            .input('AgreedAmount', sql.Decimal(12, 2), accepted.ProposedAmount)
            .query(`
                UPDATE dbo.Proposals
                SET Status = 'Rejected'
                WHERE ProjectID = @ProjectID AND ProposalID <> @ProposalID AND Status = 'Pending';

                UPDATE dbo.Projects
                SET Status = 'Assigned'
                WHERE ProjectID = @ProjectID;

                IF NOT EXISTS (SELECT 1 FROM dbo.Assignments WHERE ProposalID = @ProposalID)
                BEGIN
                    INSERT INTO dbo.Assignments (ProposalID, AgreedAmount)
                    VALUES (@ProposalID, @AgreedAmount);
                END
            `);

        await transaction.commit();
        return accepted;
    } catch (err) {
        await transaction.rollback();
        throw err;
    }
}

module.exports = { getAllProposals, getFreelancerIdByUserId, createProposal, acceptProposal };
