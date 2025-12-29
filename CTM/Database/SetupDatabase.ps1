# CTM Database Setup Script for PowerShell
# This script will create the database and seed data

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CTM Database Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# SQL Server instance name - UPDATE THIS TO MATCH YOUR SERVER
$serverName = "DESKTOP-E9PKOMF\SQLEXPRESS01"
$databaseName = "CTMDB"

Write-Host "Server: $serverName" -ForegroundColor Yellow
Write-Host "Database: $databaseName" -ForegroundColor Yellow
Write-Host ""

# Check if sqlcmd is available
$sqlcmdPath = Get-Command sqlcmd -ErrorAction SilentlyContinue
if (-not $sqlcmdPath) {
    Write-Host "ERROR: sqlcmd not found. Please install SQL Server Command Line Utilities." -ForegroundColor Red
    Write-Host "Alternatively, use SQL Server Management Studio (SSMS) to run the scripts manually." -ForegroundColor Yellow
    exit 1
}

Write-Host "Step 1: Creating database schema..." -ForegroundColor Yellow
$schemaScript = Join-Path $PSScriptRoot "Schema.sql"
$schemaResult = sqlcmd -S $serverName -i $schemaScript -b

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to create database schema." -ForegroundColor Red
    Write-Host "Error details:" -ForegroundColor Red
    Write-Host $schemaResult -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Make sure SQL Server is running" -ForegroundColor White
    Write-Host "2. Verify server name: $serverName" -ForegroundColor White
    Write-Host "3. Check Windows Authentication permissions" -ForegroundColor White
    Write-Host "4. Try connecting in SSMS first to verify connection" -ForegroundColor White
    exit 1
}

Write-Host "✓ Database schema created successfully!" -ForegroundColor Green
Write-Host ""

Write-Host "Step 2: Seeding initial data..." -ForegroundColor Yellow
$seedScript = Join-Path $PSScriptRoot "SeedData.sql"
$seedResult = sqlcmd -S $serverName -d $databaseName -i $seedScript -b

if ($LASTEXITCODE -ne 0) {
    Write-Host "WARNING: Failed to seed data, but schema was created." -ForegroundColor Yellow
    Write-Host "You can run SeedData.sql manually in SSMS." -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "✓ Seed data inserted successfully!" -ForegroundColor Green
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Default Login Credentials:" -ForegroundColor Yellow
Write-Host "  Admin:    admin / admin123" -ForegroundColor White
Write-Host "  Employee: sarah.jenkins / employee123" -ForegroundColor White
Write-Host "  Client:   sarah.jones / client123" -ForegroundColor White
Write-Host ""

