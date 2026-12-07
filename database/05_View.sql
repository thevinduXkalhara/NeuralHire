-- Simple Open Projects Marketplace View
USE NeuralHire;
GO
CREATE  VIEW dbo.vw_OpenProjects
AS
SELECT
    P.ProjectID,
    P.Title,
    P.Budget,
    P.Deadline,
    U.FullName AS ClientName,
    dbo.fn_Proposalcount(P.ProjectID) AS ProposalCount
FROM dbo.Projects P
INNER JOIN dbo.Clients C
    ON P.ClientID = C.ClientID
INNER JOIN dbo.Users U
    ON C.UserID = U.UserID
WHERE P.Status = 'Open';
GO