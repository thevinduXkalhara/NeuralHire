USE NeuralHire;
GO

-- Roll back changes if an error occurs
SET XACT_ABORT ON;

BEGIN TRANSACTION;

-- Check whether the progress column exists
IF COL_LENGTH('dbo.Assignments', 'ProgressPercent') IS NULL
BEGIN
    THROW 50070, 'Run file 01 first.', 1;
END;


-- Add project delivery link
IF COL_LENGTH('dbo.Assignments', 'DeliveryLink') IS NULL
BEGIN
    ALTER TABLE dbo.Assignments
    ADD DeliveryLink NVARCHAR(2048) NULL;
END;


-- Add project completion notes
IF COL_LENGTH('dbo.Assignments', 'CompletionNotes') IS NULL
BEGIN
    ALTER TABLE dbo.Assignments
    ADD CompletionNotes NVARCHAR(2000) NULL;
END;


-- Add project submission date
IF COL_LENGTH('dbo.Assignments', 'SubmittedAt') IS NULL
BEGIN
    ALTER TABLE dbo.Assignments
    ADD SubmittedAt DATETIME2 NULL;
END;


-- Add client revision feedback
IF COL_LENGTH('dbo.Assignments', 'RevisionFeedback') IS NULL
BEGIN
    ALTER TABLE dbo.Assignments
    ADD RevisionFeedback NVARCHAR(2000) NULL;
END;


-- Add demonstration payment method
IF COL_LENGTH('dbo.Payments', 'DemoPaymentMethod') IS NULL
BEGIN
    ALTER TABLE dbo.Payments
    ADD DemoPaymentMethod NVARCHAR(30) NULL;
END;


-- Add payment receipt link
IF COL_LENGTH('dbo.Payments', 'ReceiptLink') IS NULL
BEGIN
    ALTER TABLE dbo.Payments
    ADD ReceiptLink NVARCHAR(2048) NULL;
END;


-- Save all changes
COMMIT TRANSACTION;
GO


-- Display updated table structures
EXEC sp_help 'dbo.Assignments';
EXEC sp_help 'dbo.Payments';