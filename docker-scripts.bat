@echo off
REM Bosta Library Management System - Docker Scripts for Windows
REM This script provides common Docker operations

setlocal enabledelayedexpansion

REM Colors for output (Windows doesn't support ANSI colors by default)
set "INFO=[INFO]"
set "SUCCESS=[SUCCESS]"
set "WARNING=[WARNING]"
set "ERROR=[ERROR]"

REM Function to print colored output
:print_status
echo %INFO% %~1
goto :eof

:print_success
echo %SUCCESS% %~1
goto :eof

REM Function to check if Docker is running
:check_docker
docker info >nul 2>&1
if errorlevel 1 (
    echo %ERROR% Docker is not running. Please start Docker and try again.
    exit /b 1
)
goto :eof

REM Function to check if Docker Compose is available
:check_docker_compose
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo %ERROR% Docker Compose is not installed. Please install Docker Compose and try again.
    exit /b 1
)
goto :eof

REM Function to start production environment
:start_production
call :print_status "Starting production environment..."
docker-compose up -d
if errorlevel 1 (
    echo %ERROR% Failed to start production environment
    exit /b 1
)
call :print_success "Production environment started successfully!"
call :print_status "Application available at: http://localhost:3000"
call :print_status "Database available at: localhost:5432"
goto :eof

REM Function to start development environment
:start_development
call :print_status "Starting development environment..."
docker-compose -f docker-compose.dev.yml up -d
if errorlevel 1 (
    echo %ERROR% Failed to start development environment
    exit /b 1
)
call :print_success "Development environment started successfully!"
call :print_status "Application available at: http://localhost:3000"
call :print_status "Prisma Studio available at: http://localhost:5555"
call :print_status "pgAdmin available at: http://localhost:5050"
goto :eof

REM Function to stop all services
:stop_all
call :print_status "Stopping all services..."
docker-compose down
docker-compose -f docker-compose.dev.yml down
call :print_success "All services stopped successfully!"
goto :eof

REM Function to view logs
:view_logs
if "%~1"=="" (
    call :print_status "Viewing all logs..."
    docker-compose logs -f
) else (
    call :print_status "Viewing logs for service: %~1"
    docker-compose logs -f "%~1"
)
goto :eof

REM Function to rebuild and restart
:rebuild
if "%~1"=="development" (
    call :print_status "Rebuilding development environment..."
    docker-compose -f docker-compose.dev.yml down
    docker-compose -f docker-compose.dev.yml build --no-cache
    docker-compose -f docker-compose.dev.yml up -d
    call :print_success "Development environment rebuilt and started!"
) else (
    call :print_status "Rebuilding production environment..."
    docker-compose down
    docker-compose build --no-cache
    docker-compose up -d
    call :print_success "Production environment rebuilt and started!"
)
goto :eof

REM Function to clean up
:cleanup
echo %WARNING% This will remove all containers, networks, and volumes. Are you sure? (y/N)
set /p response=
if /i "!response!"=="y" (
    call :print_status "Cleaning up Docker resources..."
    docker-compose down -v --remove-orphans
    docker-compose -f docker-compose.dev.yml down -v --remove-orphans
    docker system prune -f
    call :print_success "Cleanup completed successfully!"
) else (
    call :print_status "Cleanup cancelled."
)
goto :eof

REM Function to show status
:show_status
call :print_status "Docker containers status:"
docker-compose ps
echo.
call :print_status "Development containers status:"
docker-compose -f docker-compose.dev.yml ps
goto :eof

REM Function to run database migrations
:run_migrations
call :print_status "Running database migrations..."
docker-compose exec app npx prisma migrate deploy
if errorlevel 1 (
    echo %ERROR% Failed to run migrations
    exit /b 1
)
call :print_success "Migrations completed successfully!"
goto :eof

REM Function to open Prisma Studio
:open_prisma_studio
call :print_status "Opening Prisma Studio..."
call :print_status "Prisma Studio will be available at: http://localhost:5555"
docker-compose up prisma-studio -d
goto :eof

REM Function to show help
:show_help
echo Bosta Library Management System - Docker Scripts for Windows
echo.
echo Usage: %~nx0 [COMMAND]
echo.
echo Commands:
echo   start-prod     Start production environment
echo   start-dev      Start development environment
echo   stop           Stop all services
echo   logs [SERVICE] View logs (all or specific service)
echo   rebuild [ENV]  Rebuild and restart (production or development)
echo   cleanup        Remove all containers, networks, and volumes
echo   status         Show status of all containers
echo   migrate        Run database migrations
echo   prisma-studio  Open Prisma Studio
echo   help           Show this help message
echo.
echo Examples:
echo   %~nx0 start-prod
echo   %~nx0 start-dev
echo   %~nx0 logs app
echo   %~nx0 rebuild development
goto :eof

REM Main script logic
:main
REM Check prerequisites
call :check_docker
if errorlevel 1 exit /b 1

call :check_docker_compose
if errorlevel 1 exit /b 1

REM Parse command
if "%~1"=="" goto :show_help

if "%~1"=="start-prod" goto :start_production
if "%~1"=="start-dev" goto :start_development
if "%~1"=="stop" goto :stop_all
if "%~1"=="logs" goto :view_logs
if "%~1"=="rebuild" goto :rebuild
if "%~1"=="cleanup" goto :cleanup
if "%~1"=="status" goto :show_status
if "%~1"=="migrate" goto :run_migrations
if "%~1"=="prisma-studio" goto :open_prisma_studio
if "%~1"=="help" goto :show_help

REM Unknown command
echo %ERROR% Unknown command: %~1
echo.
goto :show_help

REM Handle view_logs with parameter
:view_logs
if "%~2"=="" (
    call :view_logs
) else (
    call :print_status "Viewing logs for service: %~2"
    docker-compose logs -f "%~2"
)
goto :eof

REM Handle rebuild with parameter
:rebuild
if "%~2"=="development" (
    call :print_status "Rebuilding development environment..."
    docker-compose -f docker-compose.dev.yml down
    docker-compose -f docker-compose.dev.yml build --no-cache
    docker-compose -f docker-compose.dev.yml up -d
    call :print_success "Development environment rebuilt and started!"
) else (
    call :print_status "Rebuilding production environment..."
    docker-compose down
    docker-compose build --no-cache
    docker-compose up -d
    call :print_success "Production environment rebuilt and started!"
)
goto :eof
