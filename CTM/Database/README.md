# Database Setup Instructions

This directory contains SQL Server database scripts for the CTM (Query Management System) application.

## Files

- **Schema.sql** - Creates the database schema (tables, indexes, views, stored procedures)
- **SeedData.sql** - Inserts sample data for development and testing

## Prerequisites

1. **SQL Server** installed on your machine. You can use:
   - SQL Server Express (free)
   - SQL Server Developer Edition (free)
   - SQL Server LocalDB (comes with Visual Studio)
   - Azure SQL Database (cloud)

2. **SQL Server Management Studio (SSMS)** or **Azure Data Studio** (optional, for running scripts manually)

## Setup Steps

### Option 1: Using SQL Server Management Studio (SSMS)

1. Open **SQL Server Management Studio**
2. Connect to your SQL Server instance:
   - For LocalDB: `(localdb)\mssqllocaldb`
   - For SQL Server Express: `localhost\SQLEXPRESS` or `.\SQLEXPRESS`
   - For full SQL Server: `localhost` or your server name
3. Open **Schema.sql** in SSMS
4. Execute the script (F5 or Execute button)
5. Open **SeedData.sql** in SSMS
6. Execute the script (F5 or Execute button)

### Option 2: Using Command Line (sqlcmd)

```powershell
# Navigate to the Database folder
cd Database

# Run Schema.sql
sqlcmd -S "(localdb)\mssqllocaldb" -i Schema.sql

# Run SeedData.sql
sqlcmd -S "(localdb)\mssqllocaldb" -i SeedData.sql
```

### Option 3: Using Entity Framework Migrations (Recommended)

The application uses Entity Framework Core, which can automatically create the database:

1. Update the connection string in `appsettings.json`
2. Open Package Manager Console in Visual Studio
3. Run the following commands:

```powershell
# Remove old migrations (if any)
Remove-Migration

# Create new migration
Add-Migration InitialCreate

# Update database
Update-Database
```

**Note:** If you use EF Migrations, you may still want to run SeedData.sql manually to populate initial data.

## Connection String Configuration

Update `appsettings.json` with your SQL Server connection string:

### For LocalDB (default):
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=CTMDB;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true"
}
```

### For SQL Server Express:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.\\SQLEXPRESS;Database=CTMDB;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true"
}
```

### For SQL Server with SQL Authentication:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Database=CTMDB;User Id=sa;Password=YourPassword;TrustServerCertificate=true;MultipleActiveResultSets=true"
}
```

### For Azure SQL Database:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=tcp:yourserver.database.windows.net,1433;Initial Catalog=CTMDB;Persist Security Info=False;User ID=yourusername;Password=yourpassword;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;"
}
```

## Database Structure

### Tables

1. **Users** - Stores user accounts (Admin, Employee, Client)
2. **Tickets** - Stores support tickets/queries
3. **TicketComments** - Stores comments and internal notes on tickets
4. **TicketTags** - Stores tags associated with tickets
5. **TicketAttachments** - Stores file attachments for tickets

### Views

- **vw_TicketStatistics** - Aggregated ticket statistics
- **vw_EmployeePerformance** - Employee performance metrics

### Stored Procedures

- **sp_GenerateTokenId** - Generates unique ticket token IDs

## Default Login Credentials

After running SeedData.sql, you can use these credentials:

### Admin
- Username: `admin`
- Password: `admin123`

### Employee
- Username: `sarah.jenkins`
- Password: `employee123`

### Client
- Username: `sarah.jones`
- Password: `client123`

**⚠️ WARNING:** These are default credentials for development only. Change them in production!

## Troubleshooting

### Error: "Cannot open database 'CTMDB'"
- Make sure SQL Server is running
- Check your connection string
- Verify the database was created successfully

### Error: "Login failed for user"
- Check your SQL Server authentication settings
- Verify the connection string credentials
- For Windows Authentication, ensure your Windows user has SQL Server access

### Error: "TrustServerCertificate"
- Add `TrustServerCertificate=true` to your connection string (already included in examples above)

## Backup and Restore

### Backup Database
```sql
BACKUP DATABASE CTMDB 
TO DISK = 'C:\Backups\CTMDB.bak'
WITH FORMAT;
```

### Restore Database
```sql
RESTORE DATABASE CTMDB 
FROM DISK = 'C:\Backups\CTMDB.bak'
WITH REPLACE;
```

