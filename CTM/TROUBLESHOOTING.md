# Troubleshooting Guide

## Login Issue: "Invalid username or password"

### Problem
You're getting "Invalid username or password" error when trying to log in.

### Solutions

#### Solution 1: Verify Database Has Seed Data

1. **Open SQL Server Management Studio**
2. **Connect to your server:** `DESKTOP-E9PKOMF\SQLEXPRESS01`
3. **Run this query to check if users exist:**

```sql
USE CTMDB;
SELECT Username, Role, FullName, Email FROM Users;
```

4. **If no users exist, run the seed script:**
   - Open `Database/SeedData.sql` in SSMS
   - Execute it (F5)

5. **Or run the verification script:**
   - Open `Database/VerifyAndSeed.sql` in SSMS
   - Execute it (F5)

#### Solution 2: Check Database Connection

1. **Verify connection string in `appsettings.json`:**
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=DESKTOP-E9PKOMF\\SQLEXPRESS01;Database=CTMDB;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true"
}
```

2. **Test the connection:**
   - Make sure SQL Server is running
   - Try connecting in SSMS with the same server name

#### Solution 3: Verify Default Credentials

After running seed data, use these credentials:

**Admin:**
- Username: `admin`
- Password: `admin123`
- Role: Select "Admin" tab

**Employee:**
- Username: `sarah.jenkins`
- Password: `employee123`
- Role: Select "Employee" tab

**Client:**
- Username: `sarah.jones`
- Password: `client123`
- Role: Select "Client" tab

#### Solution 4: Check API Connection

1. **Verify backend is running:**
   - Backend should be on `http://localhost:5081`
   - Check if Swagger is accessible: `http://localhost:5081/swagger`

2. **Test login API directly:**
   - Open Swagger UI
   - Try the `/api/auth/login` endpoint
   - Use: `{ "username": "admin", "password": "admin123", "role": "Admin" }`

3. **Check CORS settings:**
   - Make sure CORS is enabled in `Program.cs`
   - Frontend runs on `http://localhost:4200`

#### Solution 5: Check Browser Console

1. **Open browser Developer Tools (F12)**
2. **Check Console tab for errors:**
   - Look for CORS errors
   - Look for network errors
   - Look for API connection errors

3. **Check Network tab:**
   - See if login request is being sent
   - Check the response status code
   - Check the response body

### Quick Fix Script

Run this SQL script to quickly add a test user:

```sql
USE CTMDB;

-- Delete existing test users
DELETE FROM Users WHERE Username IN ('admin', 'testuser');

-- Insert admin user
INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
VALUES ('admin', 'admin123', 'Admin', 'John Doe', 'admin@ctm.com', 'Administration', GETUTCDATE(), 1);

-- Insert test employee
INSERT INTO Users (Username, PasswordHash, Role, FullName, Email, Department, CreatedAt, IsActive)
VALUES ('testuser', 'test123', 'Employee', 'Test User', 'test@ctm.com', 'Support', GETUTCDATE(), 1);

-- Verify
SELECT Username, Role, FullName FROM Users;
```

## Common Issues

### Issue: Database doesn't exist
**Solution:** Run `Database/Schema.sql` first to create the database.

### Issue: "Cannot open database 'CTMDB'"
**Solution:** 
1. Check SQL Server is running
2. Verify server name in connection string
3. Make sure database was created

### Issue: CORS errors in browser
**Solution:** 
1. Check `Program.cs` has CORS enabled
2. Verify frontend URL is allowed
3. Restart backend after CORS changes

### Issue: API returns 404
**Solution:**
1. Check backend is running
2. Verify API URL in `auth.ts` matches backend port
3. Check route is correct: `/api/auth/login`

### Issue: Password doesn't match
**Solution:**
1. Passwords are stored as plain text (for demo)
2. Make sure you're using exact password from seed data
3. Check for extra spaces in username/password

## Testing Steps

1. **Verify Database:**
   ```sql
   USE CTMDB;
   SELECT COUNT(*) as UserCount FROM Users;
   ```

2. **Test Backend API:**
   - Start backend (F5 in Visual Studio)
   - Open `http://localhost:5081/swagger`
   - Test `/api/auth/login` endpoint

3. **Test Frontend:**
   - Start frontend (`npm start` in ClientApp)
   - Open `http://localhost:4200`
   - Try logging in with default credentials

4. **Check Logs:**
   - Backend console for errors
   - Browser console (F12) for frontend errors
   - Network tab for API calls

## Still Having Issues?

1. **Clear browser cache and localStorage:**
   - Open DevTools (F12)
   - Application tab → Local Storage → Clear all
   - Refresh page

2. **Restart everything:**
   - Stop backend
   - Stop frontend
   - Restart backend
   - Restart frontend

3. **Check all files are saved:**
   - Make sure all changes are saved
   - Rebuild solution in Visual Studio

4. **Verify environment:**
   - .NET SDK installed
   - Node.js installed
   - SQL Server running

