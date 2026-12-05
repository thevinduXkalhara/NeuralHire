USE NeuralHire;
GO

CREATE TABLE Role (
    RoleID INT IDENTITY(1,1) PRIMARY KEY,
    RoleName NVARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE Users (
    UserID INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL ,
    Email NVARCHAR(254) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(254) NOT NULL,
    RoleID INT NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    FOREIGN KEY (RoleID)
    REFERENCES dbo.[Role](RoleID)

);
Go

CREATE TABLE Skills (
    SkillID INT IDENTITY(1,1) PRIMARY KEY,
    SkillName NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(500)
);
GO

CREATE TABLE Services (
    ServiceID INT IDENTITY(1,1) PRIMARY KEY,
    ServiceName NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(500)
);
GO


CREATE TABLE Freelancers (
    FreelancerID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL UNIQUE,
    ProfessionalTitle NVARCHAR(100) NOT NULL,
    Biography NVARCHAR(MAX),
    ExperienceYears INT NOT NULL DEFAULT 0
        CHECK (ExperienceYears >= 0),
    HourlyRate DECIMAL(10,2) NOT NULL
        CHECK (HourlyRate >= 0),

    FOREIGN KEY (UserID)
        REFERENCES dbo.Users(UserID)
);
GO


CREATE TABLE Clients (
    ClientID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL UNIQUE,
    CompanyName NVARCHAR(150),
    Industry NVARCHAR(100),
    CompanyDescription NVARCHAR(500),
    Website NVARCHAR(255),

    FOREIGN KEY (UserID)
        REFERENCES dbo.Users(UserID)
);
GO


CREATE TABLE FreelancerSkills (
    FreelancerID INT NOT NULL,
    SkillID INT NOT NULL,

    PRIMARY KEY (FreelancerID, SkillID),

    FOREIGN KEY (FreelancerID)
        REFERENCES dbo.Freelancers(FreelancerID),

    FOREIGN KEY (SkillID)
        REFERENCES dbo.Skills(SkillID)
);
GO


CREATE TABLE FreelancerServices (
    FreelancerID INT NOT NULL,
    ServiceID INT NOT NULL,

    PRIMARY KEY (FreelancerID, ServiceID),

    FOREIGN KEY (FreelancerID)
        REFERENCES dbo.Freelancers(FreelancerID),

    FOREIGN KEY (ServiceID)
        REFERENCES dbo.Services(ServiceID)
);
GO


CREATE TABLE Projects (
    ProjectID INT IDENTITY(1,1) PRIMARY KEY,
    ClientID INT NOT NULL,
    ServiceID INT NOT NULL,
    Title NVARCHAR(150) NOT NULL,
    Description NVARCHAR(MAX) NOT NULL,
    Budget DECIMAL(12,2) NOT NULL
        CHECK (Budget > 0),
    Deadline DATE NOT NULL,

    Status NVARCHAR(30) NOT NULL DEFAULT 'Open'
        CHECK (Status IN (
            'Open',
            'Assigned',
            'In Progress',
            'Submitted',
            'Completed',
            'Cancelled'
        )),

    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    FOREIGN KEY (ClientID)
        REFERENCES dbo.Clients(ClientID),

    FOREIGN KEY (ServiceID)
        REFERENCES dbo.Services(ServiceID)
);
GO


CREATE TABLE ProjectRequirements (
    RequirementID INT IDENTITY(1,1) PRIMARY KEY,
    ProjectID INT NOT NULL,
    RequirementDescription NVARCHAR(500) NOT NULL,

    FOREIGN KEY (ProjectID)
        REFERENCES dbo.Projects(ProjectID)
);
GO


CREATE TABLE ProjectSkills (
    ProjectID INT NOT NULL,
    SkillID INT NOT NULL,

    PRIMARY KEY (ProjectID, SkillID),

    FOREIGN KEY (ProjectID)
        REFERENCES dbo.Projects(ProjectID),

    FOREIGN KEY (SkillID)
        REFERENCES dbo.Skills(SkillID)
);
GO


CREATE TABLE Proposals (
    ProposalID INT IDENTITY(1,1) PRIMARY KEY,
    ProjectID INT NOT NULL,
    FreelancerID INT NOT NULL,
    CoverLetter NVARCHAR(MAX) NOT NULL,

    ProposedAmount DECIMAL(12,2) NOT NULL
        CHECK (ProposedAmount > 0),

    EstimatedDays INT NOT NULL
        CHECK (EstimatedDays > 0),

    Status NVARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (Status IN (
            'Pending',
            'Accepted',
            'Rejected',
            'Withdrawn'
        )),

    SubmittedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    UNIQUE (ProjectID, FreelancerID),

    FOREIGN KEY (ProjectID)
        REFERENCES dbo.Projects(ProjectID),

    FOREIGN KEY (FreelancerID)
        REFERENCES dbo.Freelancers(FreelancerID)
);
GO


CREATE TABLE Assignments (
    AssignmentID INT IDENTITY(1,1) PRIMARY KEY,
    ProposalID INT NOT NULL UNIQUE,

    AgreedAmount DECIMAL(12,2) NOT NULL
        CHECK (AgreedAmount > 0),

    AssignedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CompletedAt DATETIME2,

    CHECK (CompletedAt >= AssignedAt),

    FOREIGN KEY (ProposalID)
        REFERENCES dbo.Proposals(ProposalID)
);
GO


CREATE TABLE Payments (
    PaymentID INT IDENTITY(1,1) PRIMARY KEY,
    AssignmentID INT NOT NULL,

    Amount DECIMAL(12,2) NOT NULL
        CHECK (Amount > 0),

    PaymentMethod NVARCHAR(30) NOT NULL
        CHECK (PaymentMethod IN (
            'Bank Transfer',
            'Credit Card',
            'Debit Card'
        )),

    TransactionReference NVARCHAR(100) NOT NULL UNIQUE,

    PaymentStatus NVARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (PaymentStatus IN (
            'Pending',
            'Completed',
            'Failed',
            'Refunded'
        )),

    PaymentDate DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    FOREIGN KEY (AssignmentID)
        REFERENCES dbo.Assignments(AssignmentID)
);
GO


CREATE TABLE Reviews (
    ReviewID INT IDENTITY(1,1) PRIMARY KEY,
    AssignmentID INT NOT NULL,
    ReviewerID INT NOT NULL,
    RevieweeID INT NOT NULL,

    Rating INT NOT NULL
        CHECK (Rating BETWEEN 1 AND 5),

    Comment NVARCHAR(1000),

    ReviewDate DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CHECK (ReviewerID <> RevieweeID),

    UNIQUE (AssignmentID, ReviewerID, RevieweeID),

    FOREIGN KEY (AssignmentID)
        REFERENCES dbo.Assignments(AssignmentID),

    FOREIGN KEY (ReviewerID)
        REFERENCES dbo.Users(UserID),

    FOREIGN KEY (RevieweeID)
        REFERENCES dbo.Users(UserID)
);
GO


CREATE TABLE Complaints (
    ComplaintID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    AssignmentID INT,

    Subject NVARCHAR(150) NOT NULL,
    Description NVARCHAR(MAX) NOT NULL,

    Status NVARCHAR(20) NOT NULL DEFAULT 'Open'
        CHECK (Status IN (
            'Open',
            'In Review',
            'Resolved'
        )),

    Resolution NVARCHAR(MAX),
    ResolvedBy INT,

    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    ResolvedAt DATETIME2,

    CHECK (ResolvedAt >= CreatedAt),

    FOREIGN KEY (UserID)
        REFERENCES dbo.Users(UserID),

    FOREIGN KEY (AssignmentID)
        REFERENCES dbo.Assignments(AssignmentID),

    FOREIGN KEY (ResolvedBy)
        REFERENCES dbo.Users(UserID)
);
GO


-- USE NeuralHire;
-- GO

-- SELECT TABLE_NAME
-- FROM INFORMATION_SCHEMA.TABLES
-- WHERE TABLE_TYPE = 'BASE TABLE'
-- ORDER BY TABLE_NAME;


-- SELECT
--     name AS ForeignKeyName,
--     OBJECT_NAME(parent_object_id) AS ChildTable,
--     OBJECT_NAME(referenced_object_id) AS ParentTable
-- FROM sys.foreign_keys
-- ORDER BY ChildTable;