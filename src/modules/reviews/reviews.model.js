const { sql, poolPromise } = require('../../config/database');


const reviewKey = 'ProjectID';

const assignmentBased = reviewKey === 'AssignmentID';

const reviewJoin = assignmentBased
    ? 'r.AssignmentID = a.AssignmentID'
    : 'r.ProjectID = pr.ProjectID';

const keyValue = assignmentBased
    ? '@AssignmentID'
    : '@ProjectID';


// Retrieve reviews sent and received by a user

async function getMyReviews(userId) {

    const pool = await poolPromise;

    const result = await pool.request()
        .input('UserID', sql.Int, userId)

        .query(`
            SELECT
                r.*,
                ${assignmentBased
                    ? 'p.ProjectID'
                    : 'a.AssignmentID'},
                p.Title AS ProjectTitle,
                ru.FullName AS ReviewerName,
                eu.FullName AS RevieweeName

            FROM dbo.Reviews r

            JOIN dbo.Assignments a
            JOIN dbo.Proposals pr
                ON a.ProposalID = pr.ProposalID
                ON ${reviewJoin}

            JOIN dbo.Projects p
                ON pr.ProjectID = p.ProjectID

            JOIN dbo.Users ru
                ON r.ReviewerID = ru.UserID

            JOIN dbo.Users eu
                ON r.RevieweeID = eu.UserID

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