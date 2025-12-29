# Quick Fix for Login Issue

## Step 1: Verify Database Setup

Run this SQL script in SQL Server Management Studio:

```sql
USE CTMDB;
GO

-- Check if users exist
SELECT Username, Role, PasswordHash FROM Users;

-- If empty, insert test users
IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'admin')
BEGIN
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
    VALUES ('admin', 'admin123', 'Admin', 'John Doe', 'admin@ctm.com', 'Administration', GETUTCDATE(), 1);
    
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
    VALUES ('sarah.jenkins', 'employee123', 'Employee', 'Sarah Jenkins', 'sarah.jenkins@ctm.com', 'Technical Support', GETUTCDATE(), 1);
    
    INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, CompanyName, CreatedAt, IsActive)
    VALUES ('sarah.jones', 'client123', 'Client', 'Sarah Jones', 'sarah@acmecorp.com', 'Acme Corp', GETUTCDATE(), 1);
    
    PRINT 'Users created successfully!';
END
ELSE
BEGIN
    PRINT 'Users already exist.';
END
GO
```

## Step 2: Test Login

1. **Start Backend:**
   - Press F5 in Visual Studio
   - Backend should run on `http://localhost:5081`

2. **Start Frontend:**
   ```bash
   cd ClientApp
   npm start
   ```

3. **Login with:**
   - **Admin:** Username: `admin`, Password: `admin123`, Role: Select "Admin"
   - **Employee:** Username: `sarah.jenkins`, Password: `employee123`, Role: Select "Employee"  
   - **Client:** Username: `sarah.jones`, Password: `client123`, Role: Select "Client"

## Step 3: Check API Response

If login still fails, check the browser console (F12) and verify:
- API call is being made to `http://localhost:5081/api/auth/login`
- Response status is 200 (not 400 or 500)
- Check the Network tab to see the actual request/response

## Common Fixes

### Fix 1: Database Connection
Make sure `appsettings.json` has:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=DESKTOP-E9PKOMF\\SQLEXPRESS01;Database=CTMDB;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true"
}
```

### Fix 2: CORS Issue
If you see CORS errors, the backend CORS is already configured in `Program.cs`. Make sure backend is running.

### Fix 3: API Port Mismatch
Check `ClientApp/src/app/services/auth.ts` has:
```typescript
private apiUrl = 'http://localhost:5081/api/auth';
```

This should match your backend port from `Properties/launchSettings.json`.

