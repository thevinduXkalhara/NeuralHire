USE NeuralHire;
GO
-- Stored Procedure 1: Update a Freelancer's Hourly Rate


CREATE OR ALTER PROCEDURE dbo.sp_UpdateFreelancerRate
    @FreelancerID INT,
    @NewRate DECIMAL(10,2)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Freelancers
    SET HourlyRate = @NewRate
    WHERE FreelancerID = @FreelancerID;
END;
GO

-- ============================================================================
-- Stored Procedure 2: Get All Projects Posted by a Specific Client
-- Returns a list of projects belonging to one ClientID
-- ============================================================================
CREATE OR ALTER PROCEDURE dbo.sp_GetProjectsByClient
    @ClientID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT ProjectID, Title, Budget, Deadline, Status
    FROM dbo.Projects
    WHERE ClientID = @ClientID;
END;
GO


CREATE OR ALTER PROCEDURE dbo.sp_GetReviewsByAssignment
    @AssignmentID INT
AS
BEGIN
    SELECT * FROM dbo.Reviews
    WHERE AssignmentID = @AssignmentID;
END;
GO