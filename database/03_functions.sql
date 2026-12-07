
-- funtions 01

CREATE FUNCTION fn_RatingAvg
(@FreelancerID INT)
RETURNS DECIMAL(4 ,2)
AS
BEGIN

    DECLARE @AvgRating DECIMAL(4,2)

    SELECT @AvgRating = AVG(CAST(R.Rating AS DECIMAL(4,2)))
    FROM dbo.Reviews R
    INNER JOIN dbo.Freelancers F
        ON R.RevieweeID = F.UserID
        WHERE F.FreelancerID = @FreelancerID;
        
        RETURN @AvgRating;
END;
GO
--Second function (Project Proposal count)
CREATE FUNCTION fn_Proposalcount 
(@ProjectID INT)
RETURNS INT
AS
BEGIN
DECLARE @Count INT;
 SELECT @Count = COUNT(*)
 FROM dbo.Proposals
 WHERE ProjectID= @ProjectID;
 RETURN ISNULL(@Count,0);
END;
GO
--Third Function (Remaining Balance)
CREATE FUNCTION fn_RemainingBalance 
(@AsignmentID INT)
RETURNS DECIMAL (12,2)
AS
BEGIN
 DECLARE @AmountAgreedX DECIMAL(12,2);
 DECLARE @TotalPaidY DECIMAL(12,2);
 SELECT @AmountAgreedX = @AmountAgreedX
 FROM dbo.Assignments
 WHERE AssignmentID=@AsignmentID;
 SELECT @TotalPaidY =ISNULL(SUM(Amount),0.00)
 FROM dbo.Payments
 WHERE AssignmentID= @AsignmentID
 AND PaymentStatus ='Completed';

    RETURN ISNULL(@AmountAgreedX, 0.00) - @TotalPaidY; 
END;
GO
--Fouth Function (Freelancer Total Earning)
CREATE FUNCTION fn_TotalEarning
(@FreelancerID INT)
RETURNS DECIMAL (12,2)
AS
BEGIN
  DECLARE @TotalE DECIMAL(12,2);
  SELECT @TotalE = ISNULL(SUM(PAY.Amount), 0.00)
  FROM dbo.Payments PAY
  INNER JOIN dbo.Assignments A
        ON PAY.AssignmentID = A.AssignmentID
   INNER JOIN dbo.Proposals PR
        ON A.ProposalID = PR.ProposalID
   WHERE PR.FreelancerID = @FreelancerID
      AND PAY.PaymentStatus = 'Completed';

    RETURN @TotalE;
END;
GO









