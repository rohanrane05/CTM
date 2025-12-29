-- =============================================
-- Fix User Roles in Database
-- This script corrects the Role values
-- =============================================

USE CTMDB;
GO

-- Check current users
SELECT Id, Username, Role, FullName, Email FROM Users;
GO

-- Fix Role values
UPDATE Users 
SET Role = 'Admin' 
WHERE Username = 'admin' AND Role != 'Admin';
GO

UPDATE Users 
SET Role = 'Employee' 
WHERE Username = 'ananya.mishara' AND Role != 'Employee';
GO

UPDATE Users 
SET Role = 'Client' 
WHERE Username = 'rohan.rane' AND Role != 'Client';
GO

-- Verify the fixes
SELECT Id, Username, Role, FullName, Email, IsActive FROM Users;
GO

-- If you want to add the correct seed users, run this:
-- Delete existing incorrect users (optional - be careful!)
/*
DELETE FROM Users WHERE Username IN ('ananya.mishara', 'rohan.rane');
GO

-- Insert correct Employee user
INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
VALUES ('sarah.jenkins', 'employee123', 'Employee', 'Sarah Jenkins', 'sarah.jenkins@ctm.com', 'Technical Support', GETUTCDATE(), 1);
GO

-- Insert correct Client user
INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, CompanyName, CreatedAt, IsActive)
VALUES ('sarah.jones', 'client123', 'Client', 'Sarah Jones', 'sarah@acmecorp.com', 'Acme Corp', GETUTCDATE(), 1);
GO
*/

PRINT 'User roles have been fixed!';
PRINT '';
PRINT 'Login Credentials:';
PRINT '  Admin:    admin / admin123';
PRINT '  Employee: ananya.mishara / annu123 (or use sarah.jenkins / employee123 if you re-seed)';
PRINT '  Client:   rohan.rane / rane123 (or use sarah.jones / client123 if you re-seed)';
GO

