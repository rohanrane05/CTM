-- =============================================
-- Fix TokenId Constraint in Database
-- This script makes TokenId nullable if needed
-- =============================================

USE CTMDB;
GO

-- Check current constraint
SELECT 
    COLUMN_NAME,
    IS_NULLABLE,
    DATA_TYPE,
    CHARACTER_MAXIMUM_LENGTH
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'Tickets' AND COLUMN_NAME = 'TokenId';
GO

-- If TokenId is NOT NULL, we need to make it nullable
-- But actually, we always generate it, so it should stay NOT NULL
-- The issue might be that it's not being set before validation

-- However, if you want to make it nullable (optional), run this:
/*
ALTER TABLE Tickets
ALTER COLUMN TokenId NVARCHAR(50) NULL;
GO

-- Update unique index to allow nulls
DROP INDEX IF EXISTS IX_Tickets_TokenId ON Tickets;
GO

CREATE UNIQUE INDEX IX_Tickets_TokenId 
ON Tickets(TokenId)
WHERE TokenId IS NOT NULL;
GO
*/

-- For now, TokenId should remain NOT NULL since we always generate it
-- The issue is in the code, not the database

PRINT 'TokenId column check complete.';
PRINT 'Note: TokenId should be NOT NULL since we always generate it.';
PRINT 'If you see errors, check that TokenId is being set in the controller.';
GO

