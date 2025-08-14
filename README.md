# 📚 Bosta Library Management System

A comprehensive Node.js-based library management system with advanced analytics, export capabilities, and robust business logic for managing books, borrowers, and lending operations.

## 🚀 Features

### Core Functionality

- **Book Management**: Add, update, delete, list, and search books with availability tracking
- **Borrower Management**: Register, update, delete, and manage borrower accounts with loan limits
- **Lending Operations**: Checkout, return, and track books with automatic overdue detection
- **Advanced Analytics**: Comprehensive reporting and insights for library operations

### Advanced Features

- **Real-time Analytics**: Library overview, book performance, borrower insights, and loan trends
- **Data Export**: CSV and XLSX export for overdue loans and borrowing processes
- **Time-based Filtering**: Export data for specific periods (e.g., last month)
- **Business Rules**: Automatic overdue detection, borrower limits, and availability tracking
- **Authentication**: JWT-based security for all protected endpoints
- **Rate Limiting**: In-memory IP-based rate limiting for API protection

## 🏗️ Architecture

### Technology Stack

- **Backend**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens
- **Validation**: Zod schema validation
- **Testing**: Jest with Supertest
- **Containerization**: Docker with Docker Compose

### Project Structure

```
src/
├── modules/
│   ├── auth/           # Authentication module
│   ├── books/          # Book management
│   ├── borrowers/      # Borrower management
│   ├── borrowing/      # Lending operations
│   └── analytics/      # Analytics and reporting
├── shared/
│   ├── database.ts     # Database connection
│   ├── middlewares/    # JWT auth, validation, rate limiting
│   └── validators/     # Request validation schemas
├── app.ts              # Express app configuration
└── server.ts           # Server entry point
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 12+
- Docker & Docker Compose (optional)

### 1. Clone and Install

```bash
git clone <repository-url>
cd Bosta-Assessment
npm install
```

### 2. Environment Setup

```bash
# Copy environment template
cp env.template .env

# Edit .env with your database credentials
DATABASE_URL="postgresql://username:password@localhost:5432/bosta_library"
JWT_SECRET="your-secret-key"
AUTH_USERNAME="admin"
AUTH_PASSWORD="admin"
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database (optional)
npm run prisma:seed
```

### 4. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## 🐳 Docker Setup

### Development Environment

```bash
# Start development services
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f app

# Stop services
docker-compose -f docker-compose.dev.yml down
```

### Production Environment

```bash
# Start production services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Available Services

- **App**: Node.js application (port 3000)
- **PostgreSQL**: Database (port 5432)
- **Prisma Studio**: Database GUI (port 5555)
- **pgAdmin**: Database administration (port 8080)

## 📊 Analytics & Export Features

### Analytics Endpoints

- `GET /analytics/overview` - Library overview statistics
- `GET /analytics/books/performance` - Book performance analytics
- `GET /analytics/borrowers/insights` - Borrower insights
- `GET /analytics/loans/trends` - Loan trends and statistics
- `GET /analytics` - All analytics in one request

### Export Endpoints

- `GET /analytics/export/overdue?format=csv&period=last-month` - Export overdue loans
- `GET /analytics/export/borrowing?format=xlsx&period=last-month` - Export borrowing processes

**Supported Formats**: CSV, XLSX
**Time Periods**: `last-month` or all-time (default)

### Preview Endpoints (JSON)

- `GET /analytics/preview/overdue?period=last-month` - Preview overdue loans data
- `GET /analytics/preview/borrowing?period=last-month` - Preview borrowing processes data

## 🔐 API Authentication

All protected endpoints require JWT authentication:

```bash
# 1. Login to get token
POST /auth/login
{
  "username": "admin",
  "password": "admin"
}

# 2. Use token in Authorization header
Authorization: Bearer <your-jwt-token>
```

## 📚 API Endpoints

### Books

- `POST /books` - Create a new book
- `GET /books` - List all books (with pagination)
- `GET /books/available` - Get available books
- `GET /books/search` - Search books by title/author/ISBN
- `GET /books/:id` - Get book by ID
- `GET /books/:id/availability` - Get book availability status
- `PUT /books/:id` - Update book details
- `DELETE /books/:id` - Delete a book

### Borrowers

- `POST /borrowers` - Register a new borrower
- `GET /borrowers` - List all borrowers (with pagination)
- `GET /borrowers/search` - Search borrowers by name/email
- `GET /borrowers/:id` - Get borrower by ID
- `GET /borrowers/:id/stats` - Get borrower statistics
- `PUT /borrowers/:id` - Update borrower details
- `DELETE /borrowers/:id` - Delete a borrower

### Borrowing

- `POST /borrowing/borrow` - Checkout a book (body: `{ bookId, borrowerId, days? }`)
- `POST /borrowing/return` - Return a book (body: `{ loanId }`)
- `GET /borrowing/borrower/:id` - Get borrower's active loans
- `GET /borrowing/borrower/:id/status` - Get borrower status
- `GET /borrowing/overdue` - List overdue loans
- `POST /borrowing/overdue/update` - Update overdue status

### Analytics

- `GET /analytics/overview` - Library overview
- `GET /analytics/books/performance` - Book performance
- `GET /analytics/borrowers/insights` - Borrower insights
- `GET /analytics/loans/trends` - Loan trends
- `GET /analytics` - All analytics

### Export

- `GET /analytics/export/overdue` - Export overdue loans
- `GET /analytics/export/borrowing` - Export borrowing processes

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test Files

```bash
# Books module tests
npm test -- --testPathPattern=book

# Analytics module tests
npm test -- --testPathPattern=analytics
```

### Test Coverage

The project includes comprehensive unit tests for:

- Book management operations
- Borrower management operations
- Borrowing business logic
- Analytics calculations
- Export functionality

## 🔧 Configuration

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/bosta_library"

# Authentication
JWT_SECRET="your-secret-key"
AUTH_USERNAME="admin"
AUTH_PASSWORD="admin"

# Application
NODE_ENV="development"
PORT=3000
```

### Database Configuration

- **Host**: PostgreSQL server
- **Port**: 5432 (default)
- **Database**: bosta_library
- **Extensions**: uuid-ossp, timezone support
- **Connection Pool**: Optimized for read-heavy operations

## 📈 Performance Features

### Database Optimization

- **Indexing**: Strategic indexes on frequently queried fields
- **Connection Pooling**: Efficient database connection management
- **Query Optimization**: Optimized Prisma queries with proper includes

### Caching & Rate Limiting

- **In-Memory Rate Limiting**: IP-based API protection
- **Efficient Queries**: Minimal database round trips
- **Response Optimization**: Proper HTTP status codes and headers

## 🚀 Deployment

### Production Build

```bash
# Build production image
docker build -t bosta-library .

# Run with environment variables
docker run -p 3000:3000 \
  -e DATABASE_URL="your-db-url" \
  -e JWT_SECRET="your-secret" \
  bosta-library
```

### Health Checks

- **Application**: `GET /health` - Returns 200 OK
- **Database**: Automatic connection verification
- **Docker**: Health check configuration included

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build TypeScript
npm run start        # Start production server
npm test             # Run tests
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Run database migrations
npm run prisma:studio      # Open Prisma Studio
```

### Code Quality

- **TypeScript**: Full type safety
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Jest**: Unit testing framework

## 🔒 Security Features

### Input Validation

- **Zod Schemas**: Comprehensive request validation
- **SQL Injection Protection**: Prisma ORM with parameterized queries
- **XSS Protection**: Input sanitization and validation

### Authentication & Authorization

- **JWT Tokens**: Secure authentication mechanism
- **Protected Routes**: All sensitive endpoints require authentication
- **Rate Limiting**: API abuse prevention

## 📊 Business Logic

### Book Management

- **Availability Tracking**: Separate total and available quantities
- **Shelf Management**: Organized book storage system
- **ISBN Validation**: Unique book identification

### Borrower Management

- **Loan Limits**: Configurable maximum books per borrower
- **Account Status**: Active/inactive borrower tracking
- **Contact Information**: Email-based communication

### Lending Operations

- **Automatic Due Dates**: Calculated based on loan duration
- **Overdue Detection**: Real-time overdue status updates
- **Return Processing**: Automatic availability updates
- **Business Rules**: Prevents invalid operations

## 🤝 Contributing

### Development Workflow

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Standards

- Follow TypeScript best practices
- Write comprehensive unit tests
- Use meaningful commit messages
- Follow the existing code structure

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Common Issues

- **Database Connection**: Verify DATABASE_URL and PostgreSQL service
- **Authentication**: Ensure JWT_SECRET is set and valid
- **Port Conflicts**: Check if port 3000 is available

### Getting Help

- Check the test files for usage examples
- Review the API documentation above
- Examine the Postman collection for endpoint details

## 🎯 Roadmap

### Planned Features

- **Reservation System**: Book reservations and holds
- **Review System**: Book ratings and reviews
- **Advanced Reporting**: Custom date range analytics
- **Bulk Operations**: Mass import/export capabilities
- **Notification System**: Email/SMS alerts for overdue books

### Performance Improvements

- **Redis Caching**: Enhanced performance for analytics
- **Database Sharding**: Horizontal scaling support
- **API Versioning**: Backward compatibility support

---

**Built with ❤️ using Node.js, TypeScript, and PostgreSQL**
