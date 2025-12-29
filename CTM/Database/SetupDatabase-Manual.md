# Manual Database Setup Instructions

Since sqlcmd is having connection issues, here's how to set up the database manually using SQL Server Management Studio (SSMS).

## Option 1: Using SQL Server Management Studio (Recommended)

### Step 1: Open SQL Server Management Studio

1. Open **SQL Server Management Studio (SSMS)**
2. In the "Connect to Server" dialog:
   - **Server type:** Database Engine
   - **Server name:** `DESKTOP-E9PKOMF\SQLEXPRESS01`
   - **Authentication:** Windows Authentication
   - Click **Connect**

### Step 2: Create Database Schema

1. Click **File** → **Open** → **File**
2. Navigate to: `CTM\Database\Schema.sql`
3. Click **Open**
4. Press **F5** or click **Execute** button
5. Wait for "Command(s) completed successfully" message

### Step 3: Seed Initial Data

1. Click **File** → **Open** → **File**
2. Navigate to: `CTM\Database\SeedData.sql`
3. Click **Open**
4. Press **F5** or click **Execute** button
5. Wait for "Command(s) completed successfully" message

### Step 4: Verify Setup

Run this query in SSMS:

```sql
USE CTMDB;
SELECT Username, Role, FullName, Email FROM Users;
```

You should see at least 3 users: admin, sarah.jenkins, and sarah.jones.

## Option 2: Using Azure Data Studio

1. Open **Azure Data Studio**
2. Connect to: `DESKTOP-E9PKOMF\SQLEXPRESS01`
3. Open `Schema.sql` and execute it
4. Open `SeedData.sql` and execute it

## Option 3: Fix sqlcmd Connection

If you want to use sqlcmd, try these commands:

### For your SQL Server Express instance:

```powershell
# Navigate to Database folder
cd CTM\Database

# Run schema script
sqlcmd -S "DESKTOP-E9PKOMF\SQLEXPRESS01" -i Schema.sql

# Run seed data script
sqlcmd -S "DESKTOP-E9PKOMF\SQLEXPRESS01" -d CTMDB -i SeedData.sql
```

### If LocalDB is not running, start it first:

```powershell
# Start LocalDB instance
sqllocaldb start mssqllocaldb

# Then run scripts
sqlcmd -S "(localdb)\mssqllocaldb" -i Schema.sql
sqlcmd -S "(localdb)\mssqllocaldb" -d CTMDB -i SeedData.sql
```

## Quick Test Script

After setup, run this to verify:

```sql
USE CTMDB;
GO

-- Check users
SELECT Username, Role, FullName FROM Users;
GO

-- Check tickets (if any)
SELECT COUNT(*) as TicketCount FROM Tickets;
GO
```

## Troubleshooting

### Error: "Cannot connect to server"
- Make sure SQL Server is running
- Check server name is correct: `DESKTOP-E9PKOMF\SQLEXPRESS01`
- Verify SQL Server Browser service is running (for named instances)

### Error: "Database CTMDB does not exist"
- Run `Schema.sql` first to create the database

### Error: "Login failed"
- Use Windows Authentication
- Make sure your Windows user has SQL Server permissions

### Error: "Permission denied"
- Right-click SQL Server in SSMS → Properties → Security
- Enable "SQL Server and Windows Authentication mode"
- Restart SQL Server service

