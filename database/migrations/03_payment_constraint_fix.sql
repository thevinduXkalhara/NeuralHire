USE NeuralHire;
GO

SET XACT_ABORT ON;
BEGIN TRY
    BEGIN TRANSACTION;
    DECLARE @ConstraintName SYSNAME;
    DECLARE @Definition NVARCHAR(MAX);
    DECLARE @SQL NVARCHAR(MAX);

    IF (SELECT COUNT(*) FROM sys.check_constraints
        WHERE parent_object_id = OBJECT_ID('dbo.Payments')
          AND definition LIKE N'%PaymentMethod%') <> 1
        THROW 50001, 'Expected one payment method CHECK constraint; inspect constraints before changing.', 1;

    SELECT @ConstraintName = name, @Definition = definition
    FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('dbo.Payments')
      AND definition LIKE N'%PaymentMethod%';

    IF @Definition NOT LIKE N'%''Simulated''%'
    BEGIN
        SET @SQL = N'ALTER TABLE dbo.Payments DROP CONSTRAINT ' + QUOTENAME(@ConstraintName) + N';';
        EXEC sys.sp_executesql @SQL;
        SET @SQL = N'ALTER TABLE dbo.Payments WITH CHECK ADD CONSTRAINT '
            + QUOTENAME(@ConstraintName) + N' CHECK ((' + @Definition
            + N') OR PaymentMethod = N''Simulated'');';
        EXEC sys.sp_executesql @SQL;
    END;
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO 