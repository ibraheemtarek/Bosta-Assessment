#!/bin/bash

# Bosta Library Management System - Docker Scripts
# This script provides common Docker operations

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
}

# Function to check if Docker Compose is available
check_docker_compose() {
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose and try again."
        exit 1
    fi
}

# Function to start production environment
start_production() {
    print_status "Starting production environment..."
    docker-compose up -d
    print_success "Production environment started successfully!"
    print_status "Application available at: http://localhost:3000"
    print_status "Database available at: localhost:5432"
}

# Function to start development environment
start_development() {
    print_status "Starting development environment..."
    docker-compose -f docker-compose.dev.yml up -d
    print_success "Development environment started successfully!"
    print_status "Application available at: http://localhost:3000"
    print_status "Prisma Studio available at: http://localhost:5555"
    print_status "pgAdmin available at: http://localhost:5050"
}

# Function to stop all services
stop_all() {
    print_status "Stopping all services..."
    docker-compose down
    docker-compose -f docker-compose.dev.yml down
    print_success "All services stopped successfully!"
}

# Function to view logs
view_logs() {
    local service=${1:-"all"}
    
    if [ "$service" = "all" ]; then
        print_status "Viewing all logs..."
        docker-compose logs -f
    else
        print_status "Viewing logs for service: $service"
        docker-compose logs -f "$service"
    fi
}

# Function to rebuild and restart
rebuild() {
    local env=${1:-"production"}
    
    if [ "$env" = "development" ]; then
        print_status "Rebuilding development environment..."
        docker-compose -f docker-compose.dev.yml down
        docker-compose -f docker-compose.dev.yml build --no-cache
        docker-compose -f docker-compose.dev.yml up -d
        print_success "Development environment rebuilt and started!"
    else
        print_status "Rebuilding production environment..."
        docker-compose down
        docker-compose build --no-cache
        docker-compose up -d
        print_success "Production environment rebuilt and started!"
    fi
}

# Function to clean up
cleanup() {
    print_warning "This will remove all containers, networks, and volumes. Are you sure? (y/N)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        print_status "Cleaning up Docker resources..."
        docker-compose down -v --remove-orphans
        docker-compose -f docker-compose.dev.yml down -v --remove-orphans
        docker system prune -f
        print_success "Cleanup completed successfully!"
    else
        print_status "Cleanup cancelled."
    fi
}

# Function to show status
show_status() {
    print_status "Docker containers status:"
    docker-compose ps
    echo ""
    print_status "Development containers status:"
    docker-compose -f docker-compose.dev.yml ps
}

# Function to run database migrations
run_migrations() {
    print_status "Running database migrations..."
    docker-compose exec app npx prisma migrate deploy
    print_success "Migrations completed successfully!"
}

# Function to open Prisma Studio
open_prisma_studio() {
    print_status "Opening Prisma Studio..."
    print_status "Prisma Studio will be available at: http://localhost:5555"
    docker-compose up prisma-studio -d
}

# Function to show help
show_help() {
    echo "Bosta Library Management System - Docker Scripts"
    echo ""
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  start-prod     Start production environment"
    echo "  start-dev      Start development environment"
    echo "  stop           Stop all services"
    echo "  logs [SERVICE] View logs (all or specific service)"
    echo "  rebuild [ENV]  Rebuild and restart (production or development)"
    echo "  cleanup        Remove all containers, networks, and volumes"
    echo "  status         Show status of all containers"
    echo "  migrate        Run database migrations"
    echo "  prisma-studio  Open Prisma Studio"
    echo "  help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 start-prod"
    echo "  $0 start-dev"
    echo "  $0 logs app"
    echo "  $0 rebuild development"
}

# Main script logic
main() {
    # Check prerequisites
    check_docker
    check_docker_compose
    
    case "${1:-help}" in
        "start-prod"|"start-prod")
            start_production
            ;;
        "start-dev"|"start-dev")
            start_development
            ;;
        "stop")
            stop_all
            ;;
        "logs")
            view_logs "$2"
            ;;
        "rebuild")
            rebuild "$2"
            ;;
        "cleanup")
            cleanup
            ;;
        "status")
            show_status
            ;;
        "migrate")
            run_migrations
            ;;
        "prisma-studio")
            open_prisma_studio
            ;;
        "help"|*)
            show_help
            ;;
    esac
}

# Run main function with all arguments
main "$@"
