-- =============================================
-- CTM Database Schema for SQL Server
-- Query Management System (CRM)
-- =============================================

USE master;
GO

-- Create database if it doesn't exist
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'CTMDB')
BEGIN
    CREATE DATABASE CTMDB;
END
GO

USE CTMDB;
GO

-- =============================================
-- Drop existing tables (in reverse order of dependencies)
-- =============================================
IF OBJECT_ID('TicketAttachments', 'U') IS NOT NULL DROP TABLE TicketAttachments;
IF OBJECT_ID('TicketTags', 'U') IS NOT NULL DROP TABLE TicketTags;
IF OBJECT_ID('TicketComments', 'U') IS NOT NULL DROP TABLE TicketComments;
IF OBJECT_ID('Tickets', 'U') IS NOT NULL DROP TABLE Tickets;
IF OBJECT_ID('Users', 'U') IS NOT NULL DROP TABLE Users;
GO

-- =============================================
-- Create Users Table
-- =============================================
CREATE TABLE Users (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Username NVARCHAR(100) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(MAX) NOT NULL,
    Role NVARCHAR(50) NOT NULL, -- Client, Employee, Admin
    FullName NVARCHAR(200) NOT NULL,
    Email NVARCHAR(200) NOT NULL UNIQUE,
    CompanyName NVARCHAR(100) NULL, -- For clients
    Department NVARCHAR(100) NULL, -- For employees
    AvatarUrl NVARCHAR(MAX) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    IsActive BIT NOT NULL DEFAULT 1
);
GO

CREATE INDEX IX_Users_Username ON Users(Username);
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_Users_Role ON Users(Role);
GO

-- =============================================
-- Create Tickets Table
-- =============================================
CREATE TABLE Tickets (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TokenId NVARCHAR(50) NOT NULL UNIQUE, -- e.g., #TKN-2023-849
    Subject NVARCHAR(500) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    Status NVARCHAR(50) NOT NULL DEFAULT 'Open', -- Open, InProgress, Resolved, Closed, PendingAction
    Priority NVARCHAR(50) NOT NULL DEFAULT 'Medium', -- Low, Medium, High
    Category NVARCHAR(100) NULL, -- Technical Support, Billing, Development, Security, Product Feedback
    Source NVARCHAR(50) NOT NULL DEFAULT 'Portal', -- Portal, Email, Phone, Chat
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    ResolvedAt DATETIME2 NULL,
    ClientId INT NOT NULL,
    AssignedToId INT NULL,
    ResolvedById INT NULL,
    
    CONSTRAINT FK_Tickets_Client FOREIGN KEY (ClientId) REFERENCES Users(Id) ON DELETE NO ACTION,
    CONSTRAINT FK_Tickets_AssignedTo FOREIGN KEY (AssignedToId) REFERENCES Users(Id) ON DELETE NO ACTION,
    CONSTRAINT FK_Tickets_ResolvedBy FOREIGN KEY (ResolvedById) REFERENCES Users(Id) ON DELETE NO ACTION
);
GO

CREATE INDEX IX_Tickets_TokenId ON Tickets(TokenId);
CREATE INDEX IX_Tickets_ClientId ON Tickets(ClientId);
CREATE INDEX IX_Tickets_AssignedToId ON Tickets(AssignedToId);
CREATE INDEX IX_Tickets_Status ON Tickets(Status);
CREATE INDEX IX_Tickets_Priority ON Tickets(Priority);
CREATE INDEX IX_Tickets_CreatedAt ON Tickets(CreatedAt);
GO

-- =============================================
-- Create TicketComments Table
-- =============================================
CREATE TABLE TicketComments (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TicketId INT NOT NULL,
    UserId INT NOT NULL,
    Content NVARCHAR(MAX) NOT NULL,
    IsInternal BIT NOT NULL DEFAULT 0, -- Internal notes vs public comments
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    
    CONSTRAINT FK_TicketComments_Ticket FOREIGN KEY (TicketId) REFERENCES Tickets(Id) ON DELETE CASCADE,
    CONSTRAINT FK_TicketComments_User FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE NO ACTION
);
GO

CREATE INDEX IX_TicketComments_TicketId ON TicketComments(TicketId);
CREATE INDEX IX_TicketComments_UserId ON TicketComments(UserId);
CREATE INDEX IX_TicketComments_CreatedAt ON TicketComments(CreatedAt);
GO

-- =============================================
-- Create TicketTags Table
-- =============================================
CREATE TABLE TicketTags (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TicketId INT NOT NULL,
    TagName NVARCHAR(50) NOT NULL, -- e.g., Billing, Bug, Dashboard
    
    CONSTRAINT FK_TicketTags_Ticket FOREIGN KEY (TicketId) REFERENCES Tickets(Id) ON DELETE CASCADE,
    CONSTRAINT UQ_TicketTags_TicketId_TagName UNIQUE (TicketId, TagName)
);
GO

CREATE INDEX IX_TicketTags_TicketId ON TicketTags(TicketId);
CREATE INDEX IX_TicketTags_TagName ON TicketTags(TagName);
GO

-- =============================================
-- Create TicketAttachments Table
-- =============================================
CREATE TABLE TicketAttachments (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TicketId INT NOT NULL,
    FileName NVARCHAR(500) NOT NULL,
    FilePath NVARCHAR(500) NULL,
    FileSize BIGINT NOT NULL, -- in bytes
    ContentType NVARCHAR(100) NULL,
    UploadedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UploadedById INT NOT NULL,
    
    CONSTRAINT FK_TicketAttachments_Ticket FOREIGN KEY (TicketId) REFERENCES Tickets(Id) ON DELETE CASCADE,
    CONSTRAINT FK_TicketAttachments_UploadedBy FOREIGN KEY (UploadedById) REFERENCES Users(Id) ON DELETE NO ACTION
);
GO

CREATE INDEX IX_TicketAttachments_TicketId ON TicketAttachments(TicketId);
CREATE INDEX IX_TicketAttachments_UploadedById ON TicketAttachments(UploadedById);
GO

-- =============================================
-- Create Stored Procedures for Common Operations
-- =============================================

-- Procedure to generate unique Token ID
CREATE OR ALTER PROCEDURE sp_GenerateTokenId
    @Year INT,
    @TokenId NVARCHAR(50) OUTPUT
AS
BEGIN
    DECLARE @MaxNumber INT;
    SELECT @MaxNumber = ISNULL(MAX(CAST(SUBSTRING(TokenId, LEN(TokenId) - 2, 3) AS INT)), 0)
    FROM Tickets
    WHERE TokenId LIKE '#TKN-' + CAST(@Year AS NVARCHAR(4)) + '-%';
    
    SET @MaxNumber = @MaxNumber + 1;
    SET @TokenId = '#TKN-' + CAST(@Year AS NVARCHAR(4)) + '-' + RIGHT('000' + CAST(@MaxNumber AS NVARCHAR(3)), 3);
END
GO

-- =============================================
-- Create Views for Reporting
-- =============================================

-- View for Ticket Statistics
CREATE OR ALTER VIEW vw_TicketStatistics AS
SELECT 
    COUNT(*) AS TotalTickets,
    SUM(CASE WHEN Status = 'Open' THEN 1 ELSE 0 END) AS OpenTickets,
    SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END) AS InProgressTickets,
    SUM(CASE WHEN Status = 'Resolved' THEN 1 ELSE 0 END) AS ResolvedTickets,
    SUM(CASE WHEN Status = 'Closed' THEN 1 ELSE 0 END) AS ClosedTickets,
    SUM(CASE WHEN AssignedToId IS NULL THEN 1 ELSE 0 END) AS UnassignedTickets,
    AVG(DATEDIFF(MINUTE, CreatedAt, ISNULL(ResolvedAt, GETUTCDATE()))) AS AvgResolutionTimeMinutes
FROM Tickets;
GO

-- View for Employee Performance
CREATE OR ALTER VIEW vw_EmployeePerformance AS
SELECT 
    u.Id AS EmployeeId,
    u.FullName,
    u.Email,
    COUNT(DISTINCT t.Id) AS TotalAssigned,
    SUM(CASE WHEN t.Status = 'Resolved' THEN 1 ELSE 0 END) AS ResolvedCount,
    SUM(CASE WHEN t.Status = 'Closed' THEN 1 ELSE 0 END) AS ClosedCount,
    AVG(CASE 
        WHEN t.Status IN ('Resolved', 'Closed') AND t.ResolvedAt IS NOT NULL 
        THEN DATEDIFF(MINUTE, t.CreatedAt, t.ResolvedAt) 
        ELSE NULL 
    END) AS AvgResolutionTimeMinutes
FROM Users u
LEFT JOIN Tickets t ON u.Id = t.AssignedToId
WHERE u.Role = 'Employee' AND u.IsActive = 1
GROUP BY u.Id, u.FullName, u.Email;
GO

PRINT 'Database schema created successfully!';
GO

