INSERT INTO Role (RoleName)
VALUES
    ('Client'),
    ('Freelancer'),
    ('Admin'),
    ('Manager');

INSERT INTO dbo.Users (FullName, Email, PasswordHash, RoleID, IsActive)
SELECT
    V.FullName,
    V.Email,
    V.PasswordHash,
    R.RoleID,
    V.IsActive
FROM (VALUES
    ('Maya Perera', 'maya.admin@example.com', 'DEMO_HASH_ADMIN', 'Admin', CAST(1 AS BIT)),
    ('Dilan Fernando', 'dilan.manager@example.com', 'DEMO_HASH_MANAGER', 'Manager', CAST(1 AS BIT)),
    ('Aruna Silva', 'aruna.client@example.com', 'DEMO_HASH_CLIENT_1', 'Client', CAST(1 AS BIT)),
    ('Ishara Jayasinghe', 'ishara.client@example.com', 'DEMO_HASH_CLIENT_2', 'Client', CAST(1 AS BIT)),
    ('Nimal Perera', 'nimal.freelancer@example.com', 'DEMO_HASH_FREELANCER_1', 'Freelancer', CAST(1 AS BIT)),
    ('Kavindi De Silva', 'kavindi.freelancer@example.com', 'DEMO_HASH_FREELANCER_2', 'Freelancer', CAST(1 AS BIT)),
    ('Tharindu Weerasinghe', 'tharindu.freelancer@example.com', 'DEMO_HASH_FREELANCER_3', 'Freelancer', CAST(1 AS BIT))
) AS V(FullName, Email, PasswordHash, RoleName, IsActive)
JOIN dbo.[Role] AS R
    ON R.RoleName = V.RoleName;

INSERT INTO dbo.Skills (SkillName, Description)
VALUES
    ('Machine Learning', 'Building and evaluating predictive models.'),
    ('Python', 'Programming for AI, data analysis, and automation.'),
    ('Natural Language Processing', 'Analyzing and processing human language, including chatbot development.'),
    ('Computer Vision', 'Recognizing and analyzing objects and patterns in images or video.'),
    ('Web Development', 'Developing and integrating websites and web applications.'),
    ('UI/UX Design', 'Designing user interfaces and improving user experience.'),
    ('SQL and Data Modelling', 'Designing relational databases and writing SQL queries.');

INSERT INTO dbo.Services (ServiceName, Description)
VALUES
    ('Predictive AI Model Development', 'Developing and evaluating machine learning models for prediction tasks.'),
    ('AI Data Analytics', 'Preparing and analyzing data to produce useful insights and reports.'),
    ('AI Chatbot Development', 'Creating chatbots that answer questions using a supplied knowledge base.'),
    ('Computer Vision Solutions', 'Building systems that identify and analyze objects in images or video.'),
    ('AI Web Application Integration', 'Adding AI features to an existing website or web application.');

   INSERT INTO dbo.Clients
    (UserID, CompanyName, Industry, CompanyDescription, Website)
SELECT
    U.UserID,
    V.CompanyName,
    V.Industry,
    V.CompanyDescription,
    V.Website
FROM (VALUES
    ('aruna.client@example.com', 'BrightPath Learning', 'Education',
     'An online learning provider exploring AI tools to support students.',
     'https://brightpath.example'),
    ('ishara.client@example.com', 'Northstar Retail', 'Retail',
     'A retail company exploring computer vision and data analytics.',
     'https://northstar.example')
) AS V(Email, CompanyName, Industry, CompanyDescription, Website)
JOIN dbo.Users AS U
    ON U.Email = V.Email
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.Clients AS C
    WHERE C.UserID = U.UserID
);

INSERT INTO dbo.Freelancers
    (UserID, ProfessionalTitle, Biography, ExperienceYears, HourlyRate)
SELECT
    U.UserID,
    V.ProfessionalTitle,
    V.Biography,
    V.ExperienceYears,
    V.HourlyRate
FROM (VALUES
    ('nimal.freelancer@example.com',
     'Machine Learning Engineer',
     'Develops predictive models and NLP solutions, including AI chatbots.',
     4, 32.00),

    ('kavindi.freelancer@example.com',
     'Computer Vision Specialist',
     'Builds image recognition and computer vision solutions for businesses.',
     3, 28.00),

    ('tharindu.freelancer@example.com',
     'Python and Web Developer',
     'Creates Python applications, data pipelines, and AI-enabled web features.',
     2, 22.50)
) AS V(Email, ProfessionalTitle, Biography, ExperienceYears, HourlyRate)
JOIN dbo.Users AS U
    ON U.Email = V.Email
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.Freelancers AS Existing
    WHERE Existing.UserID = U.UserID
);

INSERT INTO dbo.FreelancerSkills (FreelancerID, SkillID)
SELECT F.FreelancerID, S.SkillID
FROM (VALUES
    ('nimal.freelancer@example.com', 'Machine Learning'),
    ('nimal.freelancer@example.com', 'Python'),
    ('nimal.freelancer@example.com', 'Natural Language Processing'),
    ('nimal.freelancer@example.com', 'Web Development'),
    ('kavindi.freelancer@example.com', 'Machine Learning'),
    ('kavindi.freelancer@example.com', 'Python'),
    ('kavindi.freelancer@example.com', 'Computer Vision'),
    ('kavindi.freelancer@example.com', 'SQL and Data Modelling'),
    ('tharindu.freelancer@example.com', 'Python'),
    ('tharindu.freelancer@example.com', 'Web Development'),
    ('tharindu.freelancer@example.com', 'UI/UX Design'),
    ('tharindu.freelancer@example.com', 'SQL and Data Modelling')
) AS V(Email, SkillName)
JOIN dbo.Users AS U
    ON U.Email = V.Email
JOIN dbo.Freelancers AS F
    ON F.UserID = U.UserID
JOIN dbo.Skills AS S
    ON S.SkillName = V.SkillName
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.FreelancerSkills AS FS
    WHERE FS.FreelancerID = F.FreelancerID
      AND FS.SkillID = S.SkillID
);

INSERT INTO dbo.FreelancerServices (FreelancerID, ServiceID)
SELECT F.FreelancerID, S.ServiceID
FROM (VALUES
    ('nimal.freelancer@example.com', 'Predictive AI Model Development'),
    ('nimal.freelancer@example.com', 'AI Chatbot Development'),
    ('nimal.freelancer@example.com', 'AI Web Application Integration'),
    ('kavindi.freelancer@example.com', 'AI Data Analytics'),
    ('kavindi.freelancer@example.com', 'Computer Vision Solutions'),
    ('tharindu.freelancer@example.com', 'AI Data Analytics'),
    ('tharindu.freelancer@example.com', 'AI Web Application Integration')
) AS V(Email, ServiceName)
JOIN dbo.Users AS U
    ON U.Email = V.Email
JOIN dbo.Freelancers AS F
    ON F.UserID = U.UserID
JOIN dbo.Services AS S
    ON S.ServiceName = V.ServiceName
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.FreelancerServices AS FS
    WHERE FS.FreelancerID = F.FreelancerID
      AND FS.ServiceID = S.ServiceID
);

INSERT INTO dbo.Projects
    (ClientID, ServiceID, Title, Description, Budget, Deadline, Status)
SELECT
    C.ClientID,
    S.ServiceID,
    V.Title,
    V.Description,
    V.Budget,
    V.Deadline,
    V.Status
FROM (VALUES
    ('BrightPath Learning', 'AI Chatbot Development',
     'Student Support AI Chatbot',
     'Build a website chatbot that answers common course and enrollment questions.',
     1200.00, '2027-03-15', 'Open'),

    ('Northstar Retail', 'Computer Vision Solutions',
     'Retail Shelf Product Recognition',
     'Create a proof of concept that identifies selected products in retail shelf images.',
     1800.00, '2027-04-30', 'Open'),

    ('BrightPath Learning', 'Predictive AI Model Development',
     'Course Completion Risk Predictor',
     'Develop a model to identify learners who may need additional support.',
     1400.00, '2027-05-31', 'Open')
) AS V(CompanyName, ServiceName, Title, Description, Budget, Deadline, Status)
JOIN dbo.Clients AS C
    ON C.CompanyName = V.CompanyName
JOIN dbo.Services AS S
    ON S.ServiceName = V.ServiceName
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.Projects AS P
    WHERE P.ClientID = C.ClientID
      AND P.Title = V.Title
);

INSERT INTO dbo.ProjectRequirements (ProjectID, RequirementDescription)
SELECT P.ProjectID, V.RequirementDescription
FROM (VALUES
    ('Student Support AI Chatbot', 'The chatbot must answer common course and enrollment questions.'),
    ('Student Support AI Chatbot', 'Staff must be able to update the chatbot knowledge base.'),
    ('Student Support AI Chatbot', 'Provide setup instructions and a short administrator guide.'),

    ('Retail Shelf Product Recognition', 'The system must recognize at least 10 agreed product categories.'),
    ('Retail Shelf Product Recognition', 'Provide evaluation results using a separate test set.'),
    ('Retail Shelf Product Recognition', 'Document known limitations of the prototype.'),

    ('Course Completion Risk Predictor', 'Use anonymized learner data for model development.'),
    ('Course Completion Risk Predictor', 'Include a summary of model performance and validation results.'),
    ('Course Completion Risk Predictor', 'Document assumptions about data privacy and handling.')
) AS V(Title, RequirementDescription)
JOIN dbo.Projects AS P
    ON P.Title = V.Title
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ProjectRequirements AS PR
    WHERE PR.ProjectID = P.ProjectID
      AND PR.RequirementDescription = V.RequirementDescription
);

INSERT INTO dbo.ProjectSkills (ProjectID, SkillID)
SELECT P.ProjectID, S.SkillID
FROM (VALUES
    ('Student Support AI Chatbot', 'Python'),
    ('Student Support AI Chatbot', 'Natural Language Processing'),
    ('Student Support AI Chatbot', 'Web Development'),

    ('Retail Shelf Product Recognition', 'Machine Learning'),
    ('Retail Shelf Product Recognition', 'Python'),
    ('Retail Shelf Product Recognition', 'Computer Vision'),

    ('Course Completion Risk Predictor', 'Machine Learning'),
    ('Course Completion Risk Predictor', 'Python'),
    ('Course Completion Risk Predictor', 'SQL and Data Modelling')
) AS V(Title, SkillName)
JOIN dbo.Projects AS P
    ON P.Title = V.Title
JOIN dbo.Skills AS S
    ON S.SkillName = V.SkillName
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ProjectSkills AS PS
    WHERE PS.ProjectID = P.ProjectID
      AND PS.SkillID = S.SkillID
);

INSERT INTO dbo.Proposals(ProjectID, FreelancerID, CoverLetter, ProposedAmount, EstimatedDays)
SELECT
    P.ProjectID,
    F.FreelancerID,
    V.CoverLetter,
    V.ProposedAmount,
    V.EstimatedDays
FROM (VALUES
    ('Student Support AI Chatbot', 'nimal.freelancer@example.com',
     'I can build a chatbot that answers common course questions using an editable knowledge base. I will also provide setup instructions and testing notes.',
     1150.00, 35),

    ('Student Support AI Chatbot', 'kavindi.freelancer@example.com',
     'I can develop a chatbot prototype, connect it to your website, and document the integration process.',
     1180.00, 42),

    ('Retail Shelf Product Recognition', 'kavindi.freelancer@example.com',
     'I can build and evaluate an image recognition prototype for the agreed product categories, with a summary of test results.',
     1700.00, 49),

    ('Retail Shelf Product Recognition', 'tharindu.freelancer@example.com',
     'I can create a Python prototype using a vision service and provide a simple interface for testing product images.',
     1600.00, 56),

    ('Course Completion Risk Predictor', 'nimal.freelancer@example.com',
     'I can create a baseline prediction model, evaluate its performance, and document assumptions about the anonymized data.',
     1350.00, 42)
) AS V(Title, Email, CoverLetter, ProposedAmount, EstimatedDays)
JOIN dbo.Projects AS P
    ON P.Title = V.Title
JOIN dbo.Users AS U
    ON U.Email = V.Email
JOIN dbo.Freelancers AS F
    ON F.UserID = U.UserID
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.Proposals AS Existing
    WHERE Existing.ProjectID = P.ProjectID
      AND Existing.FreelancerID = F.FreelancerID
);

-- Accept Nimal's chatbot proposal and Kavindi's computer vision proposal.
UPDATE P
SET P.Status = 'Accepted'
FROM dbo.Proposals AS P
JOIN dbo.Projects AS PR
    ON PR.ProjectID = P.ProjectID
JOIN dbo.Freelancers AS F
    ON F.FreelancerID = P.FreelancerID
JOIN dbo.Users AS U
    ON U.UserID = F.UserID
WHERE P.Status = 'Pending'
  AND (
        (PR.Title = 'Student Support AI Chatbot'
         AND U.Email = 'nimal.freelancer@example.com')
     OR (PR.Title = 'Retail Shelf Product Recognition'
         AND U.Email = 'kavindi.freelancer@example.com')
  );

-- Create an assignment for each accepted proposal, if one does not already exist.
INSERT INTO dbo.Assignments (ProposalID, AgreedAmount)
SELECT P.ProposalID, V.AgreedAmount
FROM (VALUES
    ('Student Support AI Chatbot', 'nimal.freelancer@example.com', 1150.00),
    ('Retail Shelf Product Recognition', 'kavindi.freelancer@example.com', 1700.00)
) AS V(Title, Email, AgreedAmount)
JOIN dbo.Projects AS PR
    ON PR.Title = V.Title
JOIN dbo.Users AS U
    ON U.Email = V.Email
JOIN dbo.Freelancers AS F
    ON F.UserID = U.UserID
JOIN dbo.Proposals AS P
    ON P.ProjectID = PR.ProjectID
   AND P.FreelancerID = F.FreelancerID
WHERE P.Status = 'Accepted'
  AND NOT EXISTS (
      SELECT 1
      FROM dbo.Assignments AS A
      WHERE A.ProposalID = P.ProposalID
  );

-- Update the project status for projects that now have assignments.
UPDATE PR
SET PR.Status = 'Assigned'
FROM dbo.Projects AS PR
WHERE PR.Title IN (
    'Student Support AI Chatbot',
    'Retail Shelf Product Recognition'
)
AND EXISTS (
    SELECT 1
    FROM dbo.Proposals AS P
    JOIN dbo.Assignments AS A
        ON A.ProposalID = P.ProposalID
    WHERE P.ProjectID = PR.ProjectID
);


SELECT
    A.AssignmentID,
    A.AgreedAmount,
    COALESCE(SUM(
        CASE WHEN P.PaymentStatus = 'Completed' THEN P.Amount ELSE 0 END
    ), 0) AS TotalCompletedPayments,
    A.AgreedAmount - COALESCE(SUM(
        CASE WHEN P.PaymentStatus = 'Completed' THEN P.Amount ELSE 0 END
    ), 0) AS RemainingBalance
FROM dbo.Assignments AS A
LEFT JOIN dbo.Payments AS P
    ON P.AssignmentID = A.AssignmentID
GROUP BY A.AssignmentID, A.AgreedAmount;

INSERT INTO dbo.Reviews
    (AssignmentID, ReviewerID, RevieweeID, Rating, Comment)
SELECT
    A.AssignmentID,
    Reviewer.UserID,
    Reviewee.UserID,
    V.Rating,
    V.Comment
FROM (VALUES
    ('Student Support AI Chatbot', 'nimal.freelancer@example.com',
     'aruna.client@example.com', 'nimal.freelancer@example.com',
     5, 'The chatbot prototype was useful, and communication was clear.'),

    ('Student Support AI Chatbot', 'nimal.freelancer@example.com',
     'nimal.freelancer@example.com', 'aruna.client@example.com',
     5, 'The client provided clear requirements and timely feedback.'),

    ('Retail Shelf Product Recognition', 'kavindi.freelancer@example.com',
     'ishara.client@example.com', 'kavindi.freelancer@example.com',
     4, 'The work showed good progress and strong technical communication.'),

    ('Retail Shelf Product Recognition', 'kavindi.freelancer@example.com',
     'kavindi.freelancer@example.com', 'ishara.client@example.com',
     5, 'The client provided useful sample images and prompt feedback.')
) AS V(Title, FreelancerEmail, ReviewerEmail, RevieweeEmail, Rating, Comment)
JOIN dbo.Projects AS P
    ON P.Title = V.Title
JOIN dbo.Proposals AS PR
    ON PR.ProjectID = P.ProjectID
JOIN dbo.Users AS FreelancerUser
    ON FreelancerUser.Email = V.FreelancerEmail
JOIN dbo.Freelancers AS F
    ON F.UserID = FreelancerUser.UserID
   AND F.FreelancerID = PR.FreelancerID
JOIN dbo.Assignments AS A
    ON A.ProposalID = PR.ProposalID
JOIN dbo.Users AS Reviewer
    ON Reviewer.Email = V.ReviewerEmail
JOIN dbo.Users AS Reviewee
    ON Reviewee.Email = V.RevieweeEmail
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.Reviews AS Existing
    WHERE Existing.AssignmentID = A.AssignmentID
      AND Existing.ReviewerID = Reviewer.UserID
      AND Existing.RevieweeID = Reviewee.UserID
);

INSERT INTO dbo.Complaints
    (UserID, AssignmentID, Subject, Description, Status,
     Resolution, ResolvedBy, CreatedAt, ResolvedAt)
SELECT
    Reporter.UserID,
    A.AssignmentID,
    V.Subject,
    V.Description,
    V.Status,
    V.Resolution,
    Resolver.UserID,
    V.CreatedAt,
    V.ResolvedAt
FROM (VALUES
    ('aruna.client@example.com', 'Student Support AI Chatbot',
     'nimal.freelancer@example.com',
     'Chatbot response needs correction',
     'Some answers need clarification before the chatbot is ready for launch.',
     'In Review', NULL, NULL,
     CAST('2026-10-20T09:00:00' AS DATETIME2), NULL),

    ('nimal.freelancer@example.com', 'Student Support AI Chatbot',
     'nimal.freelancer@example.com',
     'Additional feature request',
     'A request was made to add a reporting feature beyond the agreed project scope.',
     'Open', NULL, NULL,
     CAST('2026-10-22T10:00:00' AS DATETIME2), NULL),

    ('ishara.client@example.com', 'Retail Shelf Product Recognition',
     'kavindi.freelancer@example.com',
     'Image delivery follow-up',
     'The client requested clarification about the submitted image evaluation results.',
     'Resolved', 'The freelancer provided the evaluation summary and clarified the results.',
     'dilan.manager@example.com',
     CAST('2026-11-15T09:00:00' AS DATETIME2),
     CAST('2026-11-18T14:00:00' AS DATETIME2))
) AS V(ReporterEmail, Title, FreelancerEmail, Subject, Description, Status,
       Resolution, ResolverEmail, CreatedAt, ResolvedAt)
JOIN dbo.Users AS Reporter
    ON Reporter.Email = V.ReporterEmail
JOIN dbo.Users AS FreelancerUser
    ON FreelancerUser.Email = V.FreelancerEmail
JOIN dbo.Freelancers AS F
    ON F.UserID = FreelancerUser.UserID
JOIN dbo.Projects AS P
    ON P.Title = V.Title
JOIN dbo.Proposals AS PR
    ON PR.ProjectID = P.ProjectID
   AND PR.FreelancerID = F.FreelancerID
JOIN dbo.Assignments AS A
    ON A.ProposalID = PR.ProposalID
LEFT JOIN dbo.Users AS Resolver
    ON Resolver.Email = V.ResolverEmail
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.Complaints AS Existing
    WHERE Existing.UserID = Reporter.UserID
      AND Existing.AssignmentID = A.AssignmentID
      AND Existing.Subject = V.Subject
);