USE NeuralHire;
GO

-- OPTIONAL: Only replace the old trigger if it incorrectly counts payments
-- and has no other required logic. Check existing totals before replacing it.
-- Keep the backend transaction and assignment locking for concurrent payments.
CREATE OR ALTER TRIGGER dbo.trg_PreventOverpayment
ON dbo.Payments
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Check if completed payments exceed the agreed amount.
    IF EXISTS (
        SELECT A.AssignmentID
        FROM dbo.Assignments A
        JOIN dbo.Payments P ON A.AssignmentID = P.AssignmentID
        WHERE P.PaymentStatus = 'Completed'
          AND A.AssignmentID IN (SELECT AssignmentID FROM inserted)
        GROUP BY A.AssignmentID, A.AgreedAmount
        HAVING SUM(P.Amount) > A.AgreedAmount
    )
    BEGIN
        THROW 50001,
            'Payment rejected: Total completed payments cannot exceed the assignment AgreedAmount.', 1;
    END;
END;
GO
