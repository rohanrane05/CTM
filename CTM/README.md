# CTM - Query Management System (CRM)

A comprehensive Customer Relationship Management (CRM) system for managing support tickets and queries, built with ASP.NET Core and Angular.

## 🎯 Features

- **Multi-Role System**: Support for Admin, Employee, and Client roles
- **Ticket Management**: Create, track, and manage support tickets
- **Real-time Updates**: Track ticket status and updates in real-time
- **Comments & Notes**: Public comments and internal notes for tickets
- **Tagging System**: Organize tickets with tags
- **File Attachments**: Attach files to tickets
- **Dashboard Analytics**: Performance metrics and statistics
- **Responsive UI**: Modern, clean interface inspired by Zoho CRM

## 🏗️ Architecture

- **Backend**: ASP.NET Core 10.0 Web API
- **Frontend**: Angular 21.0
- **Database**: SQL Server
- **Authentication**: JWT Bearer Tokens
- **ORM**: Entity Framework Core

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Visual Studio 2022** (Community, Professional, or Enterprise)
   - Download from: https://visualstudio.microsoft.com/
   - Make sure to install:
     - ASP.NET and web development workload
     - .NET desktop development workload
     - SQL Server Express LocalDB (included with Visual Studio)

2. **SQL Server** (choose one):
   - **SQL Server LocalDB** (recommended for development - comes with Visual Studio)
   - **SQL Server Express** (free, standalone)
   - **SQL Server Developer Edition** (free, full-featured)
   - Download from: https://www.microsoft.com/sql-server/sql-server-downloads

3. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - This is required for the Angular frontend

4. **npm** (comes with Node.js)

5. **Git** (optional, for version control)
   - Download from: https://git-scm.com/

## 🚀 Installation Steps

### Step 1: Clone or Download the Project

If using Git:
```bash
git clone <repository-url>
cd CTM
```

Or download and extract the project to a folder.

### Step 2: Open Project in Visual Studio

1. Open **Visual Studio 2022**
2. Click **File** → **Open** → **Project/Solution**
3. Navigate to the project folder and select `CTM.csproj`
4. Wait for Visual Studio to restore NuGet packages (this happens automatically)

### Step 3: Set Up SQL Server Database

#### Option A: Using SQL Scripts (Recommended for First-Time Setup)

1. **Open SQL Server Management Studio (SSMS)** or **Azure Data Studio**
   - If you don't have SSMS, download it from: https://docs.microsoft.com/sql/ssms/download-sql-server-management-studio-ssms

2. **Connect to SQL Server**
   - For LocalDB: Server name = `(localdb)\mssqllocaldb`
   - For SQL Server Express: Server name = `localhost\SQLEXPRESS` or `.\SQLEXPRESS`
   - Authentication: Windows Authentication

3. **Run Database Scripts**
   - Open `Database/Schema.sql` in SSMS
   - Execute the script (Press F5 or click Execute)
   - Open `Database/SeedData.sql` in SSMS
   - Execute the script (Press F5 or click Execute)

#### Option B: Using Entity Framework Migrations

1. Open **Package Manager Console** in Visual Studio
   - View → Other Windows → Package Manager Console

2. Run the following commands:
```powershell
# Remove existing migrations if any
Remove-Migration -Force

# Create new migration
Add-Migration InitialCreate

# Update database
Update-Database
```

3. **Seed Initial Data** (optional):
   - Run `Database/SeedData.sql` manually in SSMS to populate sample data

### Step 4: Configure Connection String

1. Open `appsettings.json` in the project root
2. Update the connection string if needed:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=CTMDB;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true"
  }
}
```

**Connection String Examples:**

- **LocalDB** (default):
  ```
  Server=(localdb)\mssqllocaldb;Database=CTMDB;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true
  ```

- **SQL Server Express**:
  ```
  Server=.\SQLEXPRESS;Database=CTMDB;Trusted_Connection=true;TrustServerCertificate=true;MultipleActiveResultSets=true
  ```

- **SQL Server with Authentication**:
  ```
  Server=localhost;Database=CTMDB;User Id=sa;Password=YourPassword;TrustServerCertificate=true;MultipleActiveResultSets=true
  ```

### Step 5: Install Frontend Dependencies

1. Open **Terminal** in Visual Studio or navigate to `ClientApp` folder in Command Prompt/PowerShell
2. Navigate to the ClientApp directory:
```bash
cd ClientApp
```

3. Install npm packages:
```bash
npm install
```

**Note:** This may take a few minutes as it downloads all Angular dependencies.

### Step 6: Build the Project

1. In Visual Studio, right-click on the solution
2. Select **Build Solution** (or press `Ctrl+Shift+B`)
3. Ensure there are no build errors

### Step 7: Run the Application

#### Running the Backend (API)

1. In Visual Studio, set `CTM` as the startup project (right-click → Set as Startup Project)
2. Press `F5` or click the **Run** button
3. The API will start on `https://localhost:5001` or `http://localhost:5000`
4. Swagger UI will be available at `https://localhost:5001/swagger` (in Development mode)

#### Running the Frontend (Angular)

1. Open a **new terminal** (keep the backend running)
2. Navigate to `ClientApp` folder:
```bash
cd ClientApp
```

3. Start the Angular development server:
```bash
npm start
```

Or:
```bash
ng serve
```

4. The Angular app will start on `http://localhost:4200`
5. Open your browser and navigate to `http://localhost:4200`

## 🔐 Default Login Credentials

After running the seed data script, you can use these credentials:

### Admin Portal
- **Username:** `admin`
- **Password:** `admin123`
- **Role:** Admin

### Employee Portal
- **Username:** `sarah.jenkins`
- **Password:** `employee123`
- **Role:** Employee

### Client Portal
- **Username:** `sarah.jones`
- **Password:** `client123`
- **Role:** Client

**⚠️ IMPORTANT:** These are default credentials for development only. Change them in production!

## 📁 Project Structure

```
CTM/
├── ClientApp/                 # Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/    # Reusable components
│   │   │   ├── dashboard/     # Dashboard components
│   │   │   ├── login/         # Login component
│   │   │   ├── services/      # Angular services
│   │   │   └── ...
│   │   └── ...
│   └── package.json
├── Controllers/               # API Controllers
│   ├── AuthController.cs
│   ├── TicketsController.cs
│   └── UsersController.cs
├── Data/                      # Data access layer
│   └── AppDbContext.cs
├── Models/                    # Entity models
│   ├── User.cs
│   ├── Ticket.cs
│   ├── TicketComment.cs
│   ├── TicketTag.cs
│   └── TicketAttachment.cs
├── Database/                  # SQL Server scripts
│   ├── Schema.sql
│   ├── SeedData.sql
│   └── README.md
├── Migrations/                # EF Core migrations
├── Program.cs                 # Application entry point
├── appsettings.json           # Configuration
└── CTM.csproj                 # Project file
```

## 🛠️ Development Commands

### Backend (ASP.NET Core)

```powershell
# Restore NuGet packages
dotnet restore

# Build project
dotnet build

# Run project
dotnet run

# Add new migration
dotnet ef migrations add MigrationName

# Update database
dotnet ef database update

# Remove last migration
dotnet ef migrations remove
```

### Frontend (Angular)

```bash
# Install dependencies
npm install

# Start development server
npm start
# or
ng serve

# Build for production
npm run build
# or
ng build

# Run tests
npm test
# or
ng test
```

## 🔧 Configuration

### JWT Settings

Edit `appsettings.json` to configure JWT:

```json
{
  "Jwt": {
    "Key": "YourSuperSecretKeyHere!",
    "Issuer": "CTM_Server",
    "Audience": "CTM_Client"
  }
}
```

**⚠️ Change the JWT Key in production!**

### CORS Settings

CORS is configured in `Program.cs`. By default, it allows all origins for development. Update this for production.

## 📊 Database Schema

The database includes the following main tables:

- **Users** - User accounts (Admin, Employee, Client)
- **Tickets** - Support tickets/queries
- **TicketComments** - Comments and internal notes
- **TicketTags** - Tags for organizing tickets
- **TicketAttachments** - File attachments

See `Database/Schema.sql` for the complete schema.

## 🐛 Troubleshooting

### Issue: "Cannot connect to SQL Server"

**Solutions:**
1. Verify SQL Server is running
2. Check the connection string in `appsettings.json`
3. Ensure SQL Server Browser service is running (for named instances)
4. Try using `(localdb)\mssqllocaldb` for LocalDB

### Issue: "npm install fails"

**Solutions:**
1. Clear npm cache: `npm cache clean --force`
2. Delete `node_modules` folder and `package-lock.json`
3. Run `npm install` again
4. Ensure Node.js version is 18 or higher

### Issue: "Angular app won't start"

**Solutions:**
1. Check if port 4200 is already in use
2. Try a different port: `ng serve --port 4201`
3. Verify all dependencies are installed: `npm install`

### Issue: "Build errors in Visual Studio"

**Solutions:**
1. Clean solution: Build → Clean Solution
2. Rebuild solution: Build → Rebuild Solution
3. Restore NuGet packages: Right-click solution → Restore NuGet Packages
4. Delete `bin` and `obj` folders, then rebuild

### Issue: "Entity Framework migration errors"

**Solutions:**
1. Ensure SQL Server is accessible
2. Check connection string
3. Delete existing migrations and recreate:
   ```powershell
   Remove-Migration -Force
   Add-Migration InitialCreate
   Update-Database
   ```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (if enabled)

### Tickets
- `GET /api/tickets` - Get all tickets (filtered by role)
- `POST /api/tickets` - Create new ticket
- `GET /api/tickets/{id}` - Get ticket by ID
- `PUT /api/tickets/{id}` - Update ticket
- `DELETE /api/tickets/{id}` - Delete ticket

### Users
- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID

**Note:** Access Swagger UI at `/swagger` in development mode for full API documentation.

## 🚀 Deployment

### Backend Deployment

1. **Publish the project:**
   ```powershell
   dotnet publish -c Release -o ./publish
   ```

2. **Deploy to:**
   - IIS (Windows Server)
   - Azure App Service
   - Docker Container
   - Linux with Kestrel

### Frontend Deployment

1. **Build for production:**
   ```bash
   cd ClientApp
   npm run build
   ```

2. **Deploy the `dist` folder to:**
   - IIS
   - Azure Static Web Apps
   - AWS S3 + CloudFront
   - Any static hosting service

### Database Deployment

1. Run `Database/Schema.sql` on your production SQL Server
2. Update connection string in production `appsettings.json`
3. Run migrations or use the SQL scripts

## 📚 Additional Resources

- [ASP.NET Core Documentation](https://docs.microsoft.com/aspnet/core)
- [Angular Documentation](https://angular.io/docs)
- [Entity Framework Core Documentation](https://docs.microsoft.com/ef/core)
- [SQL Server Documentation](https://docs.microsoft.com/sql)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is provided as-is for educational and development purposes.

## 📧 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the database README in `Database/README.md`
3. Check API documentation at `/swagger` when running

## 🎉 Getting Started Checklist

- [ ] Visual Studio 2022 installed
- [ ] SQL Server installed and running
- [ ] Node.js installed
- [ ] Project opened in Visual Studio
- [ ] Database created (Schema.sql executed)
- [ ] Seed data loaded (SeedData.sql executed)
- [ ] Connection string configured
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Project builds successfully
- [ ] Backend runs without errors
- [ ] Frontend runs without errors
- [ ] Can log in with default credentials

---

**Happy Coding! 🚀**

