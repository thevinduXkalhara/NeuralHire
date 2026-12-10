const { sql, poolPromise } = require('../../config/database');


// Read the actual database schema instead of assuming a review foreign key.
async function getReviewSchema(pool) {
    const { recordset } = await pool.request().query(`
        SELECT
            COL_LENGTH('dbo.Reviews', 'AssignmentID') AS AssignmentKey,
            COL_LENGTH('dbo.Reviews', 'ProjectID') AS ProjectKey;
    `);

    const schema = recordset[0];
    if (schema?.AssignmentKey != null) {
        return { reviewKey: 'AssignmentID', keyValue: '@AssignmentID' };
    }
    if (schema?.ProjectKey != null) {
        return { reviewKey: 'ProjectID', keyValue: '@ProjectID' };
    }
    throw new Error('dbo.Reviews has no visible AssignmentID or ProjectID column. Check database schema and permissions.');
}


// Retrieve reviews sent and received by a user

async function getMyReviews(userId) {

    const pool = await poolPromise;

    const { reviewKey } = await getReviewSchema(pool);
    // These SQL fragments are selected only from fixed developer-defined strings.
    const assignmentBased = reviewKey === 'AssignmentID';

    const result = await pool.request()
        .input('UserID', sql.Int, userId)
        .query(`
            SELECT
                r.*,
                ${assignmentBased ? 'p.ProjectID' : 'a.AssignmentID'},
                p.Title AS ProjectTitle,
                ru.FullName AS ReviewerName,
                eu.FullName AS RevieweeName
            FROM dbo.Reviews r
            ${assignmentBased ? `
                JOIN dbo.Assignments a ON r.AssignmentID = a.AssignmentID
                JOIN dbo.Proposals pr ON a.ProposalID = pr.ProposalID
                JOIN dbo.Projects p ON pr.ProjectID = p.ProjectID
            ` : `
                JOIN dbo.Projects p ON r.ProjectID = p.ProjectID
                OUTER APPLY (
                    SELECT TOP (1) a1.AssignmentID
                    FROM dbo.Assignments a1
                    JOIN dbo.Proposals pr1 ON a1.ProposalID = pr1.ProposalID
                    WHERE pr1.ProjectID = p.ProjectID
                    ORDER BY a1.AssignmentID DESC
                ) a
            `}
            JOIN dbo.Users ru ON r.ReviewerID = ru.UserID
            JOIN dbo.Users eu ON r.RevieweeID = eu.UserID
            WHERE r.ReviewerID = @UserID
               OR r.RevieweeID = @UserID
            ORDER BY r.ReviewID DESC
        `);

    return result.recordset;
}


// Create review

async function createReview({
    assignmentId,
    reviewerId,
    role,
    rating,
    comment
}) {

    const pool = await poolPromise;

    const { reviewKey, keyValue } = await getReviewSchema(pool);

    const result = await pool.request()

        .input('AssignmentID', sql.Int, assignmentId)
        .input('ReviewerID', sql.Int, reviewerId)
        .input('Role', sql.NVarChar(30), role)
        .input('Rating', sql.Int, rating)
        .input('Comment', sql.NVarChar(1000), comment)

        .query(`
            SET XACT_ABORT ON;
            SET NOCOUNT ON;

            BEGIN TRY

                BEGIN TRANSACTION;

                DECLARE @ProjectID INT;
                DECLARE @RevieweeID INT;

                SELECT
                    @ProjectID = p.ProjectID,

                    @RevieweeID = CASE

                        WHEN @Role = 'client'
                             AND c.UserID = @ReviewerID
                            THEN f.UserID

                        WHEN @Role = 'freelancer'
                             AND f.UserID = @ReviewerID
                            THEN c.UserID

                    END

                FROM dbo.Assignments a
                    WITH (UPDLOCK, HOLDLOCK)

                JOIN dbo.Proposals pr
                    ON a.ProposalID = pr.ProposalID

                JOIN dbo.Projects p
                    ON pr.ProjectID = p.ProjectID

                JOIN dbo.Clients c
                    ON p.ClientID = c.ClientID

                JOIN dbo.Freelancers f
                    ON pr.FreelancerID = f.FreelancerID

                JOIN dbo.Users u
                    ON u.UserID = @ReviewerID

                WHERE a.AssignmentID = @AssignmentID
                AND a.CompletedAt IS NOT NULL
                AND pr.Status = 'Accepted'
                AND u.IsActive = 1;

                IF @RevieweeID IS NULL
                    OR @RevieweeID = @ReviewerID

                    THROW 50040, 'Review not permitted.', 1;

                -- NEW: Check full payment

                    IF EXISTS (
                        SELECT 1
                        FROM dbo.Assignments A
                        WHERE A.AssignmentID = @AssignmentID
                        AND A.AgreedAmount > (
                            SELECT ISNULL(SUM(P.Amount), 0)
                            FROM dbo.Payments P
                            WHERE P.AssignmentID = A.AssignmentID
                            AND P.PaymentStatus = 'Completed'
                        )
                    )
                    BEGIN
                        THROW 50042,
                        'Full payment is required before submitting a review.',
                        1;
                    END;    


                IF EXISTS (
                    SELECT 1
                    FROM dbo.Reviews
                    WHERE ${reviewKey} = ${keyValue}
                    AND ReviewerID = @ReviewerID
                )

                    THROW 50041, 'Review already submitted.', 1;


                INSERT INTO dbo.Reviews (
                    ${reviewKey},
                    ReviewerID,
                    RevieweeID,
                    Rating,
                    Comment
                )

                VALUES (
                    ${keyValue},
                    @ReviewerID,
                    @RevieweeID,
                    @Rating,
                    @Comment
                );

                COMMIT TRANSACTION;

                SELECT *
                FROM dbo.Reviews
                WHERE ${reviewKey} = ${keyValue}
                AND ReviewerID = @ReviewerID;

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
    getMyReviews,
    createReview
};