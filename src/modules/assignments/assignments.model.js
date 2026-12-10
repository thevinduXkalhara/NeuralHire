const { sql, poolPromise } = require('../../config/database');


// Retrieve assignments belonging to the logged-in user

async function getMyAssignments(userId, role, assignmentId = null) {

    const pool = await poolPromise;

    const result = await pool.request()

        .input('UserID', sql.Int, userId)
        .input('Role', sql.NVarChar(30), role)
        .input('AssignmentID', sql.Int, assignmentId)

        .query(`
            SELECT
                A.AssignmentID,
                A.ProposalID,
                A.ProgressPercent,
                PR.ProjectID,
                PR.FreelancerID,
                A.AgreedAmount,
                A.AssignedAt,
                A.AssignedAt AS AssignedDate,
                A.CompletedAt,

                P.Title AS ProjectTitle,
                P.Description,
                P.Budget AS ProjectBudget,
                P.Deadline,
                P.Status AS ProjectStatus,

                CASE
                    WHEN A.CompletedAt IS NOT NULL
                        THEN 'Completed'
                    ELSE P.Status
                END AS Status,

                C.UserID AS ClientUserID,
                CU.FullName AS ClientName,

                F.UserID AS FreelancerUserID,
                FU.FullName AS FreelancerName

            FROM dbo.Assignments A

            JOIN dbo.Proposals PR
                ON A.ProposalID = PR.ProposalID

            JOIN dbo.Projects P
                ON PR.ProjectID = P.ProjectID

            JOIN dbo.Clients C
                ON P.ClientID = C.ClientID

            JOIN dbo.Freelancers F
                ON PR.FreelancerID = F.FreelancerID

            JOIN dbo.Users CU
                ON C.UserID = CU.UserID

            JOIN dbo.Users FU
                ON F.UserID = FU.UserID

            WHERE (
                (@Role = 'client'
                    AND C.UserID = @UserID
                    AND CU.IsActive = 1)

                OR

                (@Role = 'freelancer'
                    AND F.UserID = @UserID
                    AND FU.IsActive = 1)
            )

            AND (
                @AssignmentID IS NULL
                OR A.AssignmentID = @AssignmentID
            )

            ORDER BY A.AssignedAt DESC
        `);

    return result.recordset;
}


// Complete an assignment

async function completeAssignment(assignmentId, userId) {

    const pool = await poolPromise;

    const result = await pool.request()

        .input('AssignmentID', sql.Int, assignmentId)
        .input('UserID', sql.Int, userId)

        .query(`
            SET XACT_ABORT ON;
            SET NOCOUNT ON;

            BEGIN TRY

                BEGIN TRANSACTION;

                DECLARE @ProjectID INT;

                SELECT @ProjectID = P.ProjectID

                FROM dbo.Assignments A WITH (UPDLOCK, HOLDLOCK)

                JOIN dbo.Proposals PR
                    ON A.ProposalID = PR.ProposalID

                JOIN dbo.Projects P
                    ON PR.ProjectID = P.ProjectID

                JOIN dbo.Clients C
                    ON P.ClientID = C.ClientID

                JOIN dbo.Users U
                    ON C.UserID = U.UserID

                WHERE A.AssignmentID = @AssignmentID
                AND C.UserID = @UserID
                AND U.IsActive = 1
                AND A.CompletedAt IS NULL
                AND A.ProgressPercent = 100
                AND PR.Status = 'Accepted'
                AND P.Status = 'Assigned';

                IF @ProjectID IS NULL
                    THROW 50030, 'Assignment unavailable.', 1;

                UPDATE dbo.Assignments
                SET CompletedAt = SYSDATETIME()
                WHERE AssignmentID = @AssignmentID;

                UPDATE dbo.Projects
                SET Status = 'Completed'
                WHERE ProjectID = @ProjectID
                AND Status = 'Assigned';

                IF @@ROWCOUNT <> 1
                    THROW 50030, 'Assignment unavailable.', 1;

                COMMIT TRANSACTION;

                SELECT *
                FROM dbo.Assignments
                WHERE AssignmentID = @AssignmentID;

            END TRY

            BEGIN CATCH

                IF @@TRANCOUNT > 0
                    ROLLBACK TRANSACTION;

                THROW;

            END CATCH
        `);

    return result.recordset[0];
}


module.exports = {
    getMyAssignments,
    completeAssignment
};