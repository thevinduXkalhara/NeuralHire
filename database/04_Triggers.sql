--Overpayment
CREATE TRIGGER dbo.trg_PreventOverpayment
ON dbo.Payments
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS 
(SELECT 1
FROM inserted I
 WHERE I.PaymentStatus = 'Completed'
 AND dbo.fn_RemainingBalance(I.AssignmentID) < 0.00)
    
    BEGIN
        RAISERROR ('Payment rejected: Total completed payments cannot exceed the assignment AgreedAmount.', 16, 1);
        ROLLBACK TRANSACTION;
    END
END;
GO