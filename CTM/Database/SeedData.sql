-- =============================================
-- CTM Database Seed Data
-- Sample data for development and testing
-- =============================================

USE CTMDB;
GO

-- Clear existing data (in reverse order of dependencies)
DELETE FROM TicketAttachments;
DELETE FROM TicketTags;
DELETE FROM TicketComments;
DELETE FROM Tickets;
DELETE FROM Users;
GO

-- Reset identity columns
DBCC CHECKIDENT ('Users', RESEED, 0);
DBCC CHECKIDENT ('Tickets', RESEED, 0);
DBCC CHECKIDENT ('TicketComments', RESEED, 0);
DBCC CHECKIDENT ('TicketTags', RESEED, 0);
DBCC CHECKIDENT ('TicketAttachments', RESEED, 0);
GO

-- =============================================
-- Insert Users
-- =============================================

-- Admin Users
INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
VALUES 
    ('admin', 'admin123', 'Admin', 'John Doe', 'admin@ctm.com', 'Administration', GETUTCDATE(), 1);

-- Employee Users
INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
VALUES 
    ('sarah.jenkins', 'employee123', 'Employee', 'Sarah Jenkins', 'sarah.jenkins@ctm.com', 'Technical Support', GETUTCDATE(), 1),
    ('michael.chen', 'employee123', 'Employee', 'Michael Chen', 'michael.chen@ctm.com', 'Technical Support', GETUTCDATE(), 1),
    ('emily.davis', 'employee123', 'Employee', 'Emily Davis', 'emily.davis@ctm.com', 'Billing Support', GETUTCDATE(), 1),
    ('alex.morgan', 'employee123', 'Employee', 'Alex Morgan', 'alex.morgan@ctm.com', 'Technical Support', GETUTCDATE(), 1);

-- Client Users
INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, CompanyName, CreatedAt, IsActive)
VALUES 
    ('sarah.jones', 'client123', 'Client', 'Sarah Jones', 'sarah@acmecorp.com', 'Acme Corp', GETUTCDATE(), 1),
    ('client1', 'client123', 'Client', 'Alex Morgan', 'alex@premiumclient.com', 'Premium Client', GETUTCDATE(), 1),
    ('globex', 'client123', 'Client', 'Globex Inc', 'contact@globex.com', 'Globex Inc', GETUTCDATE(), 1),
    ('stark', 'client123', 'Client', 'Stark Industries', 'contact@stark.com', 'Stark Ind.', GETUTCDATE(), 1),
    ('techflow', 'client123', 'Client', 'TechFlow', 'contact@techflow.com', 'TechFlow', GETUTCDATE(), 1),
    ('massive', 'client123', 'Client', 'Massive Dynamic', 'contact@massive.com', 'Massive Dynamic', GETUTCDATE(), 1);
GO

-- =============================================
-- Insert Tickets
-- =============================================

DECLARE @ClientId1 INT = (SELECT Id FROM Users WHERE Username = 'sarah.jones');
DECLARE @ClientId2 INT = (SELECT Id FROM Users WHERE Username = 'client1');
DECLARE @ClientId3 INT = (SELECT Id FROM Users WHERE Username = 'globex');
DECLARE @ClientId4 INT = (SELECT Id FROM Users WHERE Username = 'stark');
DECLARE @ClientId5 INT = (SELECT Id FROM Users WHERE Username = 'techflow');
DECLARE @ClientId6 INT = (SELECT Id FROM Users WHERE Username = 'massive');

DECLARE @EmployeeId1 INT = (SELECT Id FROM Users WHERE Username = 'sarah.jenkins');
DECLARE @EmployeeId2 INT = (SELECT Id FROM Users WHERE Username = 'michael.chen');
DECLARE @EmployeeId3 INT = (SELECT Id FROM Users WHERE Username = 'emily.davis');

-- Ticket 1: In Progress
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ClientId, AssignedToId)
VALUES 
    ('#TKN-2023-849', 'Login Issues on Mobile App', 
     'I am unable to log in to the mobile application. Getting authentication error.', 
     'InProgress', 'High', 'Technical Support', 'Portal', 
     DATEADD(DAY, -10, GETUTCDATE()), DATEADD(HOUR, -2, GETUTCDATE()), 
     @ClientId1, @EmployeeId1);

-- Ticket 2: Resolved
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ResolvedAt, ClientId, AssignedToId, ResolvedById)
VALUES 
    ('#TKN-2023-842', 'Clarification on Invoice #4402', 
     'Need clarification on charges in invoice #4402 for October.', 
     'Resolved', 'Medium', 'Billing', 'Email', 
     DATEADD(DAY, -12, GETUTCDATE()), DATEADD(DAY, -1, GETUTCDATE()), DATEADD(DAY, -1, GETUTCDATE()),
     @ClientId2, @EmployeeId3, @EmployeeId3);

-- Ticket 3: Pending Action
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ClientId)
VALUES 
    ('#TKN-2023-830', 'API Integration Request', 
     'We need to integrate your API into our system. Please provide documentation and credentials.', 
     'PendingAction', 'High', 'Development', 'Portal', 
     DATEADD(DAY, -14, GETUTCDATE()), DATEADD(DAY, -3, GETUTCDATE()), 
     @ClientId3, NULL);

-- Ticket 4: Resolved
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ResolvedAt, ClientId, AssignedToId, ResolvedById)
VALUES 
    ('#TKN-2023-815', 'Account Access Restoration', 
     'My account was locked. Need to restore access immediately.', 
     'Resolved', 'High', 'Security', 'Portal', 
     DATEADD(DAY, -16, GETUTCDATE()), DATEADD(DAY, -15, GETUTCDATE()), DATEADD(DAY, -15, GETUTCDATE()),
     @ClientId4, @EmployeeId2, @EmployeeId2);

-- Ticket 5: Closed
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ResolvedAt, ClientId, AssignedToId, ResolvedById)
VALUES 
    ('#TKN-2023-799', 'Feature Request: Dark Mode', 
     'Please add dark mode theme to the application.', 
     'Closed', 'Low', 'Product Feedback', 'Portal', 
     DATEADD(DAY, -19, GETUTCDATE()), DATEADD(DAY, -18, GETUTCDATE()), DATEADD(DAY, -18, GETUTCDATE()),
     @ClientId5, @EmployeeId1, @EmployeeId1);

-- Ticket 6: Open (Unassigned)
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ClientId)
VALUES 
    ('#TKN-2023-1024', 'Unable to access enterprise dashboard', 
     'Getting 404 error when clicking the Invoices tab. This happens on Chrome and Firefox.', 
     'Open', 'High', 'Technical Support', 'Email', 
     DATEADD(HOUR, -2, GETUTCDATE()), DATEADD(HOUR, -2, GETUTCDATE()), 
     @ClientId1, NULL);

-- Ticket 7: Open (Unassigned)
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ClientId)
VALUES 
    ('#TKN-2023-1023', 'Billing discrepancy in June invoice', 
     'There is a discrepancy in the June invoice. Please review and correct.', 
     'Open', 'Medium', 'Billing', 'Email', 
     DATEADD(HOUR, -3, GETUTCDATE()), DATEADD(HOUR, -3, GETUTCDATE()), 
     @ClientId4, NULL);

-- Ticket 8: In Progress
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ClientId, AssignedToId)
VALUES 
    ('#TKN-2023-1021', 'Feature Request: Dark Mode', 
     'Please consider adding a dark mode option to the portal.', 
     'InProgress', 'Low', 'Product Feedback', 'Portal', 
     DATEADD(DAY, -1, GETUTCDATE()), DATEADD(HOUR, -5, GETUTCDATE()), 
     @ClientId5, @EmployeeId1);

-- Ticket 9: Open
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ClientId, AssignedToId)
VALUES 
    ('#TKN-2023-1018', 'API Documentation Error', 
     'The API documentation has incorrect endpoint URLs.', 
     'Open', 'Medium', 'Development', 'Portal', 
     DATEADD(DAY, -2, GETUTCDATE()), DATEADD(DAY, -2, GETUTCDATE()), 
     @ClientId5, @EmployeeId2);

-- Ticket 10: Resolved
INSERT INTO Tickets (TokenId, Subject, Description, Status, Priority, Category, Source, CreatedAt, UpdatedAt, ResolvedAt, ClientId, AssignedToId, ResolvedById)
VALUES 
    ('#TKN-2023-1015', 'Subscription Renewal Failed', 
     'My subscription renewal payment failed. Please help resolve this issue.', 
     'Resolved', 'High', 'Billing', 'Portal', 
     DATEADD(DAY, -3, GETUTCDATE()), DATEADD(DAY, -3, GETUTCDATE()), DATEADD(DAY, -3, GETUTCDATE()),
     @ClientId6, @EmployeeId3, @EmployeeId3);
GO

-- =============================================
-- Insert Ticket Comments
-- =============================================

DECLARE @Ticket1Id INT = (SELECT Id FROM Tickets WHERE TokenId = '#TKN-2023-849');
DECLARE @Ticket2Id INT = (SELECT Id FROM Tickets WHERE TokenId = '#TKN-2023-842');
DECLARE @Ticket6Id INT = (SELECT Id FROM Tickets WHERE TokenId = '#TKN-2023-1024');

DECLARE @AdminId INT = (SELECT Id FROM Users WHERE Username = 'admin');

-- Comments for Ticket #TKN-2023-1024 (from seed data example)
INSERT INTO TicketComments (TicketId, UserId, Content, IsInternal, CreatedAt)
VALUES 
    (@Ticket6Id, @ClientId1, 
     'Hi Support Team, I get a 404 error when clicking the ''Invoices'' tab. This happens on Chrome and Firefox. Please assist immediately as we have end of month reporting due tomorrow. I''ve attached a screenshot of the error I am seeing.', 
     0, DATEADD(HOUR, -2, GETUTCDATE()));

-- System update comment (internal)
INSERT INTO TicketComments (TicketId, UserId, Content, IsInternal, CreatedAt)
VALUES 
    (@Ticket6Id, @AdminId, 
     'Changed status from Open to In Progress', 
     1, DATEADD(HOUR, -1, GETUTCDATE()));

-- Internal note
INSERT INTO TicketComments (TicketId, UserId, Content, IsInternal, CreatedAt)
VALUES 
    (@Ticket6Id, @AdminId, 
     'Investigating backend logs. It seems the symlink for the assets directory was broken during the last deployment. Fixing it now.', 
     1, DATEADD(MINUTE, -30, GETUTCDATE()));

-- Resolution comment
INSERT INTO TicketComments (TicketId, UserId, Content, IsInternal, CreatedAt)
VALUES 
    (@Ticket6Id, @AdminId, 
     'Hi Sarah, I''ve fixed the broken link issue in the navigation bar. The invoices tab should be loading correctly now. Please clear your cache and try again. Let me know if you face any further issues.', 
     0, DATEADD(MINUTE, -15, GETUTCDATE()));
GO

-- =============================================
-- Insert Ticket Tags
-- =============================================

DECLARE @Ticket1Id INT = (SELECT Id FROM Tickets WHERE TokenId = '#TKN-2023-849');
DECLARE @Ticket2Id INT = (SELECT Id FROM Tickets WHERE TokenId = '#TKN-2023-842');
DECLARE @Ticket6Id INT = (SELECT Id FROM Tickets WHERE TokenId = '#TKN-2023-1024');

INSERT INTO TicketTags (TicketId, TagName)
VALUES 
    (@Ticket6Id, 'Billing'),
    (@Ticket6Id, 'Bug'),
    (@Ticket6Id, 'Dashboard'),
    (@Ticket1Id, 'Mobile'),
    (@Ticket1Id, 'Authentication'),
    (@Ticket2Id, 'Billing'),
    (@Ticket2Id, 'Invoice');
GO

PRINT 'Seed data inserted successfully!';
GO

