USE NeuralHire;
GO

-- Prevent overpayments
CREATE OR ALTER TRIGGER dbo.trg_PreventOverpayment
ON dbo.Payments
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Check whether total payments exceed the agreed amount
    IF EXISTS (
        SELECT A.AssignmentID
        FROM dbo.Assignments A
        INNER JOIN dbo.Payments P
            ON A.AssignmentID = P.AssignmentID

        WHERE P.PaymentStatus = 'Completed'
        AND A.AssignmentID IN (
            SELECT AssignmentID
            FROM inserted
        )

        GROUP BY A.AssignmentID, A.AgreedAmount
        HAVING SUM(P.Amount) > A.AgreedAmount
    )
    BEGIN
        RAISERROR ('Payment rejected: Total payments exceed the agreed amount.', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END;
END;
GO