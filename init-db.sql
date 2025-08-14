-- Database initialization script for Bosta Library Management System
-- This script runs when the PostgreSQL container starts for the first time

-- Create the library database if it doesn't exist
-- (PostgreSQL creates it automatically based on POSTGRES_DB environment variable)

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Set timezone
SET timezone = 'UTC';

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Note: The actual tables will be created by Prisma migrations
-- This script is for any additional database setup that might be needed

-- Create indexes for better performance (these will be created by Prisma, but keeping for reference)
-- CREATE INDEX IF NOT EXISTS idx_books_title ON "Book" (title);
-- CREATE INDEX IF NOT EXISTS idx_books_author ON "Book" (author);
-- CREATE INDEX IF NOT EXISTS idx_books_isbn ON "Book" (isbn);
-- CREATE INDEX IF NOT EXISTS idx_books_available_quantity ON "Book" (available_quantity);
-- CREATE INDEX IF NOT EXISTS idx_loans_borrower_return_date ON "Loan" (borrower_id, return_date);
-- CREATE INDEX IF NOT EXISTS idx_loans_due_date_return_date ON "Loan" (due_date, return_date);

-- Grant necessary permissions
GRANT ALL PRIVILEGES ON DATABASE library TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;

-- Set default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
