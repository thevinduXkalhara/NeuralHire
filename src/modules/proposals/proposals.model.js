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

async function acceptProposal(proposalId, userId) {

    const pool = await poolPromise;

    const result = await pool.request()

        .input('ProposalID', sql.Int, proposalId)

        .input('UserID', sql.Int, userId)

        .query(`
            SET XACT_ABORT ON;
            SET NOCOUNT ON;

            BEGIN TRY

                BEGIN TRANSACTION;

                DECLARE @ProjectID INT;
                DECLARE @AgreedAmount DECIMAL(12,2);

                -- Find project

                SELECT @ProjectID = ProjectID
                FROM dbo.Proposals
                WHERE ProposalID = @ProposalID;

                -- Verify client ownership

                IF NOT EXISTS (
                    SELECT 1
                    FROM dbo.Projects P WITH (UPDLOCK, HOLDLOCK)
                    JOIN dbo.Clients C
                        ON P.ClientID = C.ClientID
                    JOIN dbo.Users U
                        ON C.UserID = U.UserID
                    WHERE P.ProjectID = @ProjectID
                    AND C.UserID = @UserID
                    AND U.IsActive = 1
                    AND P.Status = 'Open'
                )
                    THROW 50010, 'Project unavailable or access denied.', 1;

                -- Check existing assignments

                IF EXISTS (
                    SELECT 1
                    FROM dbo.Assignments A
                    JOIN dbo.Proposals PR
                        ON A.ProposalID = PR.ProposalID
                    WHERE PR.ProjectID = @ProjectID
                )
                    THROW 50011, 'Project already assigned.', 1;

                -- Retrieve proposal amount

                SELECT @AgreedAmount = ProposedAmount
                FROM dbo.Proposals
                WHERE ProposalID = @ProposalID
                AND Status = 'Pending';

                IF @AgreedAmount IS NULL OR @AgreedAmount <= 0
                    THROW 50012, 'Proposal unavailable.', 1;

                -- Accept selected proposal

                UPDATE dbo.Proposals
                SET Status = 'Accepted'
                WHERE ProposalID = @ProposalID
                AND Status = 'Pending';

                IF @@ROWCOUNT <> 1
                    THROW 50012, 'Proposal unavailable.', 1;

                -- Reject other proposals

                UPDATE dbo.Proposals
                SET Status = 'Rejected'
                WHERE ProjectID = @ProjectID
                AND ProposalID <> @ProposalID
                AND Status = 'Pending';

                -- Update project status

                UPDATE dbo.Projects
                SET Status = 'Assigned'
                WHERE ProjectID = @ProjectID;

                -- Create assignment

                INSERT INTO dbo.Assignments (
                    ProposalID,
                    AgreedAmount
                )
                VALUES (
                    @ProposalID,
                    @AgreedAmount
                );

                COMMIT TRANSACTION;

                SELECT *
                FROM dbo.Assignments
                WHERE ProposalID = @ProposalID;

            END TRY

            BEGIN CATCH

                IF @@TRANCOUNT > 0
                    ROLLBACK TRANSACTION;

                THROW;

            END CATCH
        `);

    return result.recordset[0];
}
module.exports = { getAllProposals, getFreelancerIdByUserId, createProposal, acceptProposal };
