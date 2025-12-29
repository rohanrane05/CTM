-- =============================================
-- Quick Fix: Update Existing Users with Correct Roles
-- =============================================

USE CTMDB;
GO

-- Fix the existing users
UPDATE Users 
SET Role = 'Employee'
WHERE Username = 'ananya.mishara';
GO

UPDATE Users 
SET Role = 'Client'
WHERE Username = 'rohan.rane';
GO

-- Verify
SELECT Username, Role, FullName, Email, IsActive FROM Users;
GO

PRINT 'Users updated successfully!';
PRINT '';
PRINT 'You can now login with:';
PRINT '  Employee: ananya.mishara / annu123';
PRINT '  Client:   rohan.rane / rane123';
PRINT '  Admin:    admin / admin123';
GO

