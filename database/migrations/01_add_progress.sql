USE NeuralHire;
GO

-- Automatically roll back the transaction if an error occurs
SET XACT_ABORT ON;

-- Add the progress column if it does not exist
BEGIN TRANSACTION;

IF COL_LENGTH('dbo.Assignments', 'ProgressPercent') IS NULL
BEGIN
    ALTER TABLE dbo.Assignments
    ADD ProgressPercent INT NOT NULL
    CONSTRAINT DF_Assignments_ProgressPercent
    DEFAULT (0) WITH VALUES;
END;

COMMIT TRANSACTION;
GO


-- Add a constraint to keep progress between 0 and 100
BEGIN TRANSACTION;

IF NOT EXISTS (
    SELECT 1
    FROM sys.check_constraints
    WHERE name = 'CK_Assignments_ProgressPercent'
    AND parent_object_id = OBJECT_ID('dbo.Assignments')
)
BEGIN
    ALTER TABLE dbo.Assignments WITH CHECK
    ADD CONSTRAINT CK_Assignments_ProgressPercent
    CHECK (ProgressPercent BETWEEN 0 AND 100);
END;


-- Set completed assignments to 100%
UPDATE dbo.Assignments
SET ProgressPercent = 100
WHERE CompletedAt IS NOT NULL
AND ProgressPercent <> 100;

COMMIT TRANSACTION;
GO