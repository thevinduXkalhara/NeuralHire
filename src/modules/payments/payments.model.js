const { sql, poolPromise } = require('../../config/database');

async function createPayment(assignmentId, userId, details) {
    const pool = await poolPromise;
    const result = await pool.request()
        .input('AssignmentID', sql.Int, assignmentId).input('UserID', sql.Int, userId)
        .input('Method', sql.NVarChar(30), details.method)
        .input('Reference', sql.NVarChar(100), 'SIM-' + details.reference)
        .input('Date', sql.Date, new Date(details.date + 'T00:00:00Z'))
        .input('ReceiptLink', sql.NVarChar(2048), details.receiptLink)
        .query(`
            SET XACT_ABORT ON;
            SET NOCOUNT ON;
            BEGIN TRY
                BEGIN TRANSACTION;
                DECLARE @Amount DECIMAL(12,2);
                SELECT @Amount = A.AgreedAmount
                FROM dbo.Assignments A WITH (UPDLOCK, HOLDLOCK)
                JOIN dbo.Proposals PR ON A.ProposalID = PR.ProposalID
                JOIN dbo.Projects P ON PR.ProjectID = P.ProjectID
                JOIN dbo.Clients C ON P.ClientID = C.ClientID
                JOIN dbo.Users U ON C.UserID = U.UserID
                WHERE A.AssignmentID = @AssignmentID AND C.UserID = @UserID
                    AND U.IsActive = 1 AND PR.Status = 'Accepted'
                    AND P.Status = 'Completed' AND A.CompletedAt IS NOT NULL;
                IF @Amount IS NULL OR @Amount <= 0 THROW 50020, 'Assignment unavailable.', 1;
                IF @Date > CAST(SYSDATETIME() AS DATE) THROW 50022, 'Payment date cannot be in the future.', 1;
                IF EXISTS (SELECT 1 FROM dbo.Payments WHERE AssignmentID = @AssignmentID)
                    THROW 50021, 'Payment already exists.', 1;
                IF EXISTS (SELECT 1 FROM dbo.Payments WITH (UPDLOCK, HOLDLOCK) WHERE TransactionReference = @Reference)
                    THROW 50023, 'Transaction reference already exists.', 1;
                INSERT INTO dbo.Payments (AssignmentID, Amount, PaymentMethod, TransactionReference,
                    PaymentStatus, PaymentDate, DemoPaymentMethod, ReceiptLink)
                VALUES (@AssignmentID, @Amount, 'Simulated', @Reference, 'Completed', @Date, @Method, @ReceiptLink);
                COMMIT TRANSACTION;
                SELECT * FROM dbo.Payments WHERE TransactionReference = @Reference;
            END TRY
            BEGIN CATCH
                IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
                THROW;
            END CATCH
        `);
    return result.recordset[0];
}
async function getMyPayments(userId, role) {
    const pool = await poolPromise;
    const result = await pool.request().input('UserID', sql.Int, userId).input('Role', sql.NVarChar(30), role)
        .query(`
            SELECT PAY.PaymentID, PAY.AssignmentID, PAY.Amount, PAY.PaymentMethod,
                PAY.DemoPaymentMethod, PAY.TransactionReference, PAY.PaymentStatus,
                PAY.PaymentDate, PAY.ReceiptLink, P.ProjectID, P.Title AS ProjectTitle,
                CU.FullName AS ClientName, FU.FullName AS FreelancerName
            FROM dbo.Payments PAY
            JOIN dbo.Assignments A ON PAY.AssignmentID = A.AssignmentID
            JOIN dbo.Proposals PR ON A.ProposalID = PR.ProposalID
            JOIN dbo.Projects P ON PR.ProjectID = P.ProjectID
            JOIN dbo.Clients C ON P.ClientID = C.ClientID
            JOIN dbo.Freelancers F ON PR.FreelancerID = F.FreelancerID
            JOIN dbo.Users CU ON C.UserID = CU.UserID
            JOIN dbo.Users FU ON F.UserID = FU.UserID
            WHERE (@Role = 'client' AND C.UserID = @UserID AND CU.IsActive = 1)
                OR (@Role = 'freelancer' AND F.UserID = @UserID AND FU.IsActive = 1)
            ORDER BY PAY.PaymentDate DESC, PAY.PaymentID DESC;
        `);
    return result.recordset;
}
module.exports = { createPayment, getMyPayments };
