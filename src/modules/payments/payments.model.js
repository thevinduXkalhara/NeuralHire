const { sql, poolPromise } = require('../../config/database');
const { randomUUID } = require('crypto');


// Create simulated payment

async function createPayment(assignmentId, userId) {

    const pool = await poolPromise;

    const reference = 'SIM-' + randomUUID();

    const result = await pool.request()

        .input('AssignmentID', sql.Int, assignmentId)
        .input('UserID', sql.Int, userId)
        .input('Reference', sql.NVarChar(100), reference)

        .query(`
            SET XACT_ABORT ON;
            SET NOCOUNT ON;

            BEGIN TRY

                BEGIN TRANSACTION;

                DECLARE @Amount DECIMAL(12,2);

                -- Retrieve amount and verify ownership

                SELECT @Amount = A.AgreedAmount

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
                AND PR.Status = 'Accepted'
                AND P.Status IN ('Assigned', 'Completed');

                IF @Amount IS NULL OR @Amount <= 0
                    THROW 50020, 'Assignment unavailable.', 1;


                -- Prevent duplicate payments

                IF EXISTS (
                    SELECT 1
                    FROM dbo.Payments
                    WHERE AssignmentID = @AssignmentID
                )
                    THROW 50021, 'Payment already exists.', 1;


                -- Record payment

                INSERT INTO dbo.Payments (
                    AssignmentID,
                    Amount,
                    PaymentMethod,
                    TransactionReference,
                    PaymentStatus
                )

                VALUES (
                    @AssignmentID,
                    @Amount,
                    'Simulated',
                    @Reference,
                    'Completed'
                );

                COMMIT TRANSACTION;


                -- Return created payment

                SELECT *
                FROM dbo.Payments
                WHERE TransactionReference = @Reference;

            END TRY

            BEGIN CATCH

                IF @@TRANCOUNT > 0
                    ROLLBACK TRANSACTION;

                THROW;

            END CATCH
        `);

    return result.recordset[0];
}


// Retrieve personal payment history

async function getMyPayments(userId, role) {

    const pool = await poolPromise;

    const result = await pool.request()

        .input('UserID', sql.Int, userId)
        .input('Role', sql.NVarChar(30), role)

        .query(`
            SELECT
                PAY.PaymentID,
                PAY.AssignmentID,
                PAY.Amount,
                PAY.PaymentMethod,
                PAY.TransactionReference,
                PAY.PaymentStatus,
                PAY.PaymentDate,

                P.ProjectID,
                P.Title AS ProjectTitle,

                CU.FullName AS ClientName,
                FU.FullName AS FreelancerName

            FROM dbo.Payments PAY

            JOIN dbo.Assignments A
                ON PAY.AssignmentID = A.AssignmentID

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
                @Role = 'client'
                AND C.UserID = @UserID
                AND CU.IsActive = 1
            )

            OR (
                @Role = 'freelancer'
                AND F.UserID = @UserID
                AND FU.IsActive = 1
            )

            ORDER BY PAY.PaymentDate DESC
        `);

    return result.recordset;
}


module.exports = {
    createPayment,
    getMyPayments
};