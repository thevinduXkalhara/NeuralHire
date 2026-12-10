USE NeuralHire;
GO

-- Create Role table
CREATE TABLE dbo.[Role] (
    RoleID INT IDENTITY(1,1) PRIMARY KEY,
    RoleName NVARCHAR(30) NOT NULL UNIQUE
);
GO


-- Create Users table
CREATE TABLE dbo.Users (
    UserID INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(254) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(254) NOT NULL,
    RoleID INT NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    FOREIGN KEY (RoleID)
        REFERENCES dbo.[Role](RoleID)
);
GO


-- Create Skills table
CREATE TABLE dbo.Skills (
    SkillID INT IDENTITY(1,1) PRIMARY KEY,
    SkillName NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(500)
);
GO


-- Create Services table
CREATE TABLE dbo.Services (
    ServiceID INT IDENTITY(1,1) PRIMARY KEY,
    ServiceName NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(500)
);
GO


-- Create Freelancers table
CREATE TABLE dbo.Freelancers (
    FreelancerID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL UNIQUE,
    ProfessionalTitle NVARCHAR(100) NOT NULL,
    Biography NVARCHAR(MAX),
    ExperienceYears INT NOT NULL DEFAULT 0,
    HourlyRate DECIMAL(10,2) NOT NULL,

    CHECK (ExperienceYears >= 0),
    CHECK (HourlyRate >= 0),

    FOREIGN KEY (UserID)
        REFERENCES dbo.Users(UserID)
);
GO


-- Create Clients table
CREATE TABLE dbo.Clients (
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


-- Connect freelancers with their skills
CREATE TABLE dbo.FreelancerSkills (
    FreelancerID INT NOT NULL,
    SkillID INT NOT NULL,

    PRIMARY KEY (FreelancerID, SkillID),

    FOREIGN KEY (FreelancerID)
        REFERENCES dbo.Freelancers(FreelancerID),

    FOREIGN KEY (SkillID)
        REFERENCES dbo.Skills(SkillID)
);
GO


-- Connect freelancers with their services
CREATE TABLE dbo.FreelancerServices (
    FreelancerID INT NOT NULL,
    ServiceID INT NOT NULL,

    PRIMARY KEY (FreelancerID, ServiceID),

    FOREIGN KEY (FreelancerID)
        REFERENCES dbo.Freelancers(FreelancerID),

    FOREIGN KEY (ServiceID)
        REFERENCES dbo.Services(ServiceID)
);
GO