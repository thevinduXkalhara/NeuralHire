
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



