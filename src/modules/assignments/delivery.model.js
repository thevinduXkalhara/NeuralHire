const { sql, poolPromise } = require('../../config/database');

async function submitDelivery(id, userId, link, notes) {
    const pool = await poolPromise;
    await pool.request().input('ID', sql.Int, id).input('UserID', sql.Int, userId)
        .input('Link', sql.NVarChar(2048), link).input('Notes', sql.NVarChar(2000), notes)
        .query(`
            SET NOCOUNT ON;
            UPDATE A SET DeliveryLink = @Link, CompletionNotes = @Notes,
                SubmittedAt = SYSDATETIME(), RevisionFeedback = NULL
            FROM dbo.Assignments A
            JOIN dbo.Proposals PR ON PR.ProposalID = A.ProposalID
            JOIN dbo.Projects P ON P.ProjectID = PR.ProjectID
            JOIN dbo.Freelancers F ON F.FreelancerID = PR.FreelancerID
            JOIN dbo.Users U ON U.UserID = F.UserID
            WHERE A.AssignmentID = @ID AND F.UserID = @UserID AND U.IsActive = 1
              AND A.CompletedAt IS NULL AND A.SubmittedAt IS NULL
              AND A.ProgressPercent = 100 AND PR.Status = 'Accepted' AND P.Status = 'Assigned';
            IF @@ROWCOUNT <> 1 THROW 50060, 'Assignment unavailable for submission.', 1;
        `);
}

async function requestRevision(id, userId, feedback) {
    const pool = await poolPromise;
    await pool.request().input('ID', sql.Int, id).input('UserID', sql.Int, userId)
        .input('Feedback', sql.NVarChar(2000), feedback).query(`
            SET NOCOUNT ON;
            UPDATE A SET SubmittedAt = NULL, RevisionFeedback = @Feedback
            FROM dbo.Assignments A
            JOIN dbo.Proposals PR ON PR.ProposalID = A.ProposalID
            JOIN dbo.Projects P ON P.ProjectID = PR.ProjectID
            JOIN dbo.Clients C ON C.ClientID = P.ClientID
            JOIN dbo.Users U ON U.UserID = C.UserID
            WHERE A.AssignmentID = @ID AND C.UserID = @UserID AND U.IsActive = 1
              AND A.CompletedAt IS NULL AND A.SubmittedAt IS NOT NULL
              AND PR.Status = 'Accepted' AND P.Status = 'Assigned';
            IF @@ROWCOUNT <> 1 THROW 50060, 'Assignment unavailable for revision.', 1;
        `);
}
module.exports = { submitDelivery, requestRevision };
