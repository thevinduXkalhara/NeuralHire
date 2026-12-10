const { sql, poolPromise } = require('../../config/database');

// Persist progress only for the active freelancer assigned to this project.
async function updateProgress(assignmentId, userId, progress) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('AssignmentID', sql.Int, assignmentId)
        .input('UserID', sql.Int, userId)
        .input('Progress', sql.Int, progress)
        .query(`
            SET XACT_ABORT ON;
            SET NOCOUNT ON;
            BEGIN TRY
                BEGIN TRANSACTION;
                UPDATE A
                SET ProgressPercent = @Progress
                FROM dbo.Assignments A
                JOIN dbo.Proposals PR ON PR.ProposalID = A.ProposalID
                JOIN dbo.Projects P ON P.ProjectID = PR.ProjectID
                JOIN dbo.Freelancers F ON F.FreelancerID = PR.FreelancerID
                JOIN dbo.Users U ON U.UserID = F.UserID
                WHERE A.AssignmentID = @AssignmentID
                  AND F.UserID = @UserID
                  AND U.IsActive = 1
                  AND A.CompletedAt IS NULL
                  AND A.SubmittedAt IS NULL
                  AND PR.Status = 'Accepted'
                  AND P.Status = 'Assigned';
                IF @@ROWCOUNT <> 1
                    THROW 50050, 'Assignment unavailable.', 1;
                SELECT AssignmentID, ProgressPercent, CompletedAt
                FROM dbo.Assignments WHERE AssignmentID = @AssignmentID;
                COMMIT TRANSACTION;
            END TRY
            BEGIN CATCH
                IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
                THROW;
            END CATCH
        `);
    return result.recordset[0];
}
module.exports = { updateProgress };
