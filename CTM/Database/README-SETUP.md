# Database Setup - Quick Guide

## ⚠️ IMPORTANT: Your SQL Server Instance

Your SQL Server instance is: **`DESKTOP-E9PKOMF\SQLEXPRESS01`**

**DO NOT use** `(localdb)\mssqllocaldb` - that's a different instance that's not running.

## 🚀 Quick Setup (Easiest Method)

### Method 1: Using SQL Server Management Studio (SSMS) - RECOMMENDED

1. **Open SQL Server Management Studio**
2. **Connect to Server:**
   - Server name: `DESKTOP-E9PKOMF\SQLEXPRESS01`
   - Authentication: Windows Authentication
   - Click **Connect**

3. **Run Quick Setup Script:**
   - Click **File** → **Open** → **File**
   - Open: `Database\QuickSetup.sql`
   - Press **F5** to execute
   - Done! ✅

This single script will:
- Create the database
- Create all tables
- Insert default users (admin, sarah.jenkins, sarah.jones)

### Method 2: Using PowerShell Script

1. **Open PowerShell** (as Administrator)
2. **Navigate to Database folder:**
   ```powershell
   cd C:\Users\admin\source\repos\CTM\CTM\Database
   ```

3. **Run the setup script:**
   ```powershell
   .\SetupDatabase.ps1
   ```

### Method 3: Manual Step-by-Step

1. **Open SSMS** and connect to `DESKTOP-E9PKOMF\SQLEXPRESS01`

2. **Run Schema.sql:**
   - File → Open → File
   - Select `Database\Schema.sql`
   - Press F5

3. **Run SeedData.sql:**
   - File → Open → File
   - Select `Database\SeedData.sql`
   - Press F5

## ✅ Verify Setup

After setup, run this in SSMS:

```sql
USE CTMDB;
SELECT Username, Role, FullName FROM Users;
```

You should see:
- admin (Admin)
- sarah.jenkins (Employee)
- sarah.jones (Client)

## 🔧 Fix sqlcmd Connection Issues

If you want to use sqlcmd from command line, use your actual server:

```powershell
# Correct command for your server
sqlcmd -S "DESKTOP-E9PKOMF\SQLEXPRESS01" -i Schema.sql
sqlcmd -S "DESKTOP-E9PKOMF\SQLEXPRESS01" -d CTMDB -i SeedData.sql
```

**NOT** `(localdb)\mssqllocaldb` - that instance isn't running on your machine.

## 🎯 Test Login After Setup

Once database is set up, test login:

1. **Start Backend:** Press F5 in Visual Studio
2. **Start Frontend:** `cd ClientApp && npm start`
3. **Login with:**
   - Admin: `admin` / `admin123` (select Admin tab)
   - Employee: `sarah.jenkins` / `employee123` (select Employee tab)
   - Client: `sarah.jones` / `client123` (select Client tab)

## ❌ Common Errors

### Error: "Cannot connect to (localdb)\mssqllocaldb"
**Solution:** Use `DESKTOP-E9PKOMF\SQLEXPRESS01` instead

### Error: "Login failed"
**Solution:** Use Windows Authentication in SSMS

### Error: "Database CTMDB does not exist"
**Solution:** Run `Schema.sql` or `QuickSetup.sql` first

### Error: "Invalid username or password" after setup
**Solution:** 
1. Verify users exist: `SELECT * FROM Users;`
2. Check password is exactly: `admin123`, `employee123`, or `client123` (no spaces)
3. Make sure you selected the correct role tab in login form

## 📞 Still Having Issues?

1. **Check SQL Server is running:**
   - Open Services (services.msc)
   - Look for "SQL Server (SQLEXPRESS01)" - should be Running

2. **Test connection in SSMS:**
   - Try connecting to `DESKTOP-E9PKOMF\SQLEXPRESS01`
   - If this fails, SQL Server isn't accessible

3. **Check connection string in appsettings.json:**
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=DESKTOP-E9PKOMF\\SQLEXPRESS01;Database=CTMDB;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true"
   }
   ```

