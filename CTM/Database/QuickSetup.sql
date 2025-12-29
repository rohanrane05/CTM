-- =============================================
-- QUICK SETUP SCRIPT
-- Run this in SQL Server Management Studio
-- Connect to: DESKTOP-E9PKOMF\SQLEXPRESS01
-- =============================================

-- Step 1: Create Database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'CTMDB')
BEGIN
    CREATE DATABASE CTMDB;
    PRINT 'Database CTMDB created successfully!';
END
ELSE
BEGIN
    PRINT 'Database CTMDB already exists.';
END
GO

USE CTMDB;
GO

-- Step 2: Create Tables (if they don't exist)
IF OBJECT_ID('Users', 'U') IS NULL
BEGIN
    -- Create Users table
    CREATE TABLE Users (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Username NVARCHAR(100) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(MAX) NOT NULL,
        Role NVARCHAR(50) NOT NULL,
        FullName NVARCHAR(200) NOT NULL,
        Email NVARCHAR(200) NOT NULL UNIQUE,
        CompanyName NVARCHAR(100) NULL,
        Department NVARCHAR(100) NULL,
        AvatarUrl NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        IsActive BIT NOT NULL DEFAULT 1
    );
    PRINT 'Users table created.';
END

IF OBJECT_ID('Tickets', 'U') IS NULL
BEGIN
    -- Create Tickets table
    CREATE TABLE Tickets (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        TokenId NVARCHAR(50) NOT NULL UNIQUE,
        Subject NVARCHAR(500) NOT NULL,
        Description NVARCHAR(MAX) NULL,
        Status NVARCHAR(50) NOT NULL DEFAULT 'Open',
        Priority NVARCHAR(50) NOT NULL DEFAULT 'Medium',
        Category NVARCHAR(100) NULL,
        Source NVARCHAR(50) NOT NULL DEFAULT 'Portal',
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
    PRINT 'Tickets table created.';
END

IF OBJECT_ID('TicketComments', 'U') IS NULL
BEGIN
    CREATE TABLE TicketComments (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        TicketId INT NOT NULL,
        UserId INT NOT NULL,
        Content NVARCHAR(MAX) NOT NULL,
        IsInternal BIT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT FK_TicketComments_Ticket FOREIGN KEY (TicketId) REFERENCES Tickets(Id) ON DELETE CASCADE,
        CONSTRAINT FK_TicketComments_User FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE NO ACTION
    );
    PRINT 'TicketComments table created.';
END

IF OBJECT_ID('TicketTags', 'U') IS NULL
BEGIN
    CREATE TABLE TicketTags (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        TicketId INT NOT NULL,
        TagName NVARCHAR(50) NOT NULL,
        CONSTRAINT FK_TicketTags_Ticket FOREIGN KEY (TicketId) REFERENCES Tickets(Id) ON DELETE CASCADE,
        CONSTRAINT UQ_TicketTags_TicketId_TagName UNIQUE (TicketId, TagName)
    );
    PRINT 'TicketTags table created.';
END

IF OBJECT_ID('TicketAttachments', 'U') IS NULL
BEGIN
    CREATE TABLE TicketAttachments (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        TicketId INT NOT NULL,
        FileName NVARCHAR(500) NOT NULL,
        FilePath NVARCHAR(500) NULL,
        FileSize BIGINT NOT NULL,
        ContentType NVARCHAR(100) NULL,
        UploadedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        UploadedById INT NOT NULL,
        CONSTRAINT FK_TicketAttachments_Ticket FOREIGN KEY (TicketId) REFERENCES Tickets(Id) ON DELETE CASCADE,
        CONSTRAINT FK_TicketAttachments_UploadedBy FOREIGN KEY (UploadedById) REFERENCES Users(Id) ON DELETE NO ACTION
    );
    PRINT 'TicketAttachments table created.';
END
GO

-- Step 3: Insert Default Users
IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'admin')
BEGIN
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
    VALUES ('admin', 'admin123', 'Admin', 'John Doe', 'admin@ctm.com', 'Administration', GETUTCDATE(), 1);
    PRINT 'Admin user created.';
END

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'sarah.jenkins')
BEGIN
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
    VALUES ('sarah.jenkins', 'employee123', 'Employee', 'Sarah Jenkins', 'sarah.jenkins@ctm.com', 'Technical Support', GETUTCDATE(), 1);
    PRINT 'Employee user created.';
END

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'sarah.jones')
BEGIN
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, CompanyName, CreatedAt, IsActive)
    VALUES ('sarah.jones', 'client123', 'Client', 'Sarah Jones', 'sarah@acmecorp.com', 'Acme Corp', GETUTCDATE(), 1);
    PRINT 'Client user created.';
END
GO

-- Step 4: Verify Setup
PRINT '';
PRINT '========================================';
PRINT 'Setup Verification';
PRINT '========================================';

SELECT 
    Username,
    Role,
    FullName,
    Email,
    CASE WHEN IsActive = 1 THEN 'Active' ELSE 'Inactive' END AS Status
FROM Users
ORDER BY Role, Username;

PRINT '';
PRINT 'Default Login Credentials:';
PRINT '  Admin:    admin / admin123';
PRINT '  Employee: sarah.jenkins / employee123';
PRINT '  Client:   sarah.jones / client123';
PRINT '';
PRINT 'Setup complete! You can now test the login.';
GO

