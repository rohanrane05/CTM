# Quick Start Guide

This is a condensed guide to get the CTM application running quickly.

## Prerequisites Check

- ✅ Visual Studio 2022 installed
- ✅ SQL Server (LocalDB, Express, or Full) installed
- ✅ Node.js 18+ installed

## 5-Minute Setup

### 1. Open Project
```
Open CTM.csproj in Visual Studio 2022
```

### 2. Create Database
**Option A: Using SSMS (Recommended)**
1. Open SQL Server Management Studio
2. Connect to `(localdb)\mssqllocaldb`
3. Open `Database/Schema.sql` → Execute (F5)
4. Open `Database/SeedData.sql` → Execute (F5)

**Option B: Using EF Migrations**
```powershell
# In Package Manager Console
Add-Migration InitialCreate
Update-Database
```

### 3. Install Frontend Dependencies
```bash
cd ClientApp
npm install
```

### 4. Run Application

**Terminal 1 - Backend:**
```bash
# In Visual Studio, press F5
# Or in terminal:
dotnet run
```

**Terminal 2 - Frontend:**
```bash
cd ClientApp
npm start
```

### 5. Access Application
- Frontend: http://localhost:4200
- API Swagger: https://localhost:5001/swagger

## Default Login

**Admin:**
- Username: `admin`
- Password: `admin123`

**Employee:**
- Username: `sarah.jenkins`
- Password: `employee123`

**Client:**
- Username: `sarah.jones`
- Password: `client123`

## Common Issues

**Database connection error?**
- Check SQL Server is running
- Verify connection string in `appsettings.json`
- Try LocalDB: `(localdb)\mssqllocaldb`

**npm install fails?**
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Port already in use?**
- Backend: Change port in `Properties/launchSettings.json`
- Frontend: `ng serve --port 4201`

## Next Steps

See `README.md` for detailed documentation and troubleshooting.

