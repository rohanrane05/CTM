# CTM Project Setup Script
# This script helps automate the setup process

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CTM Project Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found. Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check if .NET SDK is installed
try {
    $dotnetVersion = dotnet --version
    Write-Host "✓ .NET SDK found: $dotnetVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ .NET SDK not found. Please install .NET SDK from https://dotnet.microsoft.com/download" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 1: Restoring NuGet packages..." -ForegroundColor Yellow
dotnet restore
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Failed to restore NuGet packages" -ForegroundColor Red
    exit 1
}
Write-Host "✓ NuGet packages restored" -ForegroundColor Green

Write-Host ""
Write-Host "Step 2: Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location ClientApp
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Failed to install npm packages" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green
Set-Location ..

Write-Host ""
Write-Host "Step 3: Building project..." -ForegroundColor Yellow
dotnet build
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Build failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Project built successfully" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Set up SQL Server database:" -ForegroundColor White
Write-Host "   - Open Database/Schema.sql in SSMS and execute it" -ForegroundColor Gray
Write-Host "   - Open Database/SeedData.sql in SSMS and execute it" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Update connection string in appsettings.json if needed" -ForegroundColor White
Write-Host ""
Write-Host "3. Run the application:" -ForegroundColor White
Write-Host "   - Backend: Press F5 in Visual Studio or run 'dotnet run'" -ForegroundColor Gray
Write-Host "   - Frontend: Run 'cd ClientApp && npm start'" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Access the application:" -ForegroundColor White
Write-Host "   - Frontend: http://localhost:4200" -ForegroundColor Gray
Write-Host "   - API Swagger: https://localhost:5001/swagger" -ForegroundColor Gray
Write-Host ""

