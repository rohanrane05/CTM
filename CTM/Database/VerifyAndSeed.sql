-- =============================================
-- CTM Database Verification and Seed Script
-- Run this to verify database exists and seed data
-- =============================================

USE CTMDB;
GO

-- Check if tables exist
IF OBJECT_ID('Users', 'U') IS NULL
BEGIN
    PRINT 'ERROR: Users table does not exist. Please run Schema.sql first.';
    RETURN;
END

IF OBJECT_ID('Tickets', 'U') IS NULL
BEGIN
    PRINT 'ERROR: Tickets table does not exist. Please run Schema.sql first.';
    RETURN;
END

PRINT '✓ Database schema verified.';
GO

-- Check if data exists
DECLARE @UserCount INT;
SELECT @UserCount = COUNT(*) FROM Users;

IF @UserCount = 0
BEGIN
    PRINT 'No users found. Seeding data...';
    EXEC sp_executesql N'
    -- Insert Admin
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
    VALUES (''admin'', ''admin123'', ''Admin'', ''John Doe'', ''admin@ctm.com'', ''Administration'', GETUTCDATE(), 1);

    -- Insert Employees
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
    VALUES 
        (''sarah.jenkins'', ''employee123'', ''Employee'', ''Sarah Jenkins'', ''sarah.jenkins@ctm.com'', ''Technical Support'', GETUTCDATE(), 1),
        (''michael.chen'', ''employee123'', ''Employee'', ''Michael Chen'', ''michael.chen@ctm.com'', ''Technical Support'', GETUTCDATE(), 1),
        (''emily.davis'', ''employee123'', ''Employee'', ''Emily Davis'', ''emily.davis@ctm.com'', ''Billing Support'', GETUTCDATE(), 1);

    -- Insert Clients
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, CompanyName, CreatedAt, IsActive)
    VALUES 
        (''sarah.jones'', ''client123'', ''Client'', ''Sarah Jones'', ''sarah@acmecorp.com'', ''Acme Corp'', GETUTCDATE(), 1),
        (''client1'', ''client123'', ''Client'', ''Alex Morgan'', ''alex@premiumclient.com'', ''Premium Client'', GETUTCDATE(), 1);
    
    PRINT ''✓ Seed data inserted successfully!'';
    ';
END
ELSE
BEGIN
    PRINT '✓ Users already exist in database.';
    PRINT 'User count: ' + CAST(@UserCount AS VARCHAR(10));
END
GO

-- Display current users
PRINT '';
PRINT 'Current Users:';
SELECT 
    Username,
    Role,
    FullName,
    Email,
    CASE WHEN IsActive = 1 THEN ''Active'' ELSE ''Inactive'' END AS Status
FROM Users
ORDER BY Role, Username;
GO

PRINT '';
PRINT '========================================';
PRINT 'Database verification complete!';
PRINT '========================================';
PRINT '';
PRINT 'Default Login Credentials:';
PRINT '  Admin:    admin / admin123';
PRINT '  Employee: sarah.jenkins / employee123';
PRINT '  Client:   sarah.jones / client123';
PRINT '';

