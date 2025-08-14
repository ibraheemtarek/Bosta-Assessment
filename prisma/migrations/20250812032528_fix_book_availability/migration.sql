-- Migration to fix book availability tracking and add constraints

-- Step 1: Add new columns to Book table
ALTER TABLE "public"."Book" ADD COLUMN "totalQuantity" INTEGER;
ALTER TABLE "public"."Book" ADD COLUMN "availableQuantity" INTEGER;

-- Step 2: Migrate existing data - set totalQuantity and availableQuantity based on current quantity
UPDATE "public"."Book" 
SET "totalQuantity" = "quantity", 
    "availableQuantity" = "quantity";

-- Step 3: Make the new columns NOT NULL after data migration
ALTER TABLE "public"."Book" ALTER COLUMN "totalQuantity" SET NOT NULL;
ALTER TABLE "public"."Book" ALTER COLUMN "availableQuantity" SET NOT NULL;

-- Step 4: Drop the old quantity column
ALTER TABLE "public"."Book" DROP COLUMN "quantity";

-- Step 5: Add new columns to Borrower table
ALTER TABLE "public"."Borrower" ADD COLUMN "maxBooks" INTEGER NOT NULL DEFAULT 3;

-- Step 6: Add new columns to Loan table
ALTER TABLE "public"."Loan" ADD COLUMN "isOverdue" BOOLEAN NOT NULL DEFAULT false;

-- Step 7: Create new indexes for performance
CREATE INDEX "Book_availableQuantity_idx" ON "public"."Book"("availableQuantity");
CREATE INDEX "Borrower_email_idx" ON "public"."Borrower"("email");
CREATE INDEX "Loan_borrowerId_returnDate_idx" ON "public"."Loan"("borrowerId", "returnDate");
CREATE INDEX "Loan_dueDate_returnDate_idx" ON "public"."Loan"("dueDate", "returnDate");
CREATE INDEX "Loan_bookId_returnDate_idx" ON "public"."Loan"("bookId", "returnDate");

-- Step 8: Update overdue loans based on current data
UPDATE "public"."Loan" 
SET "isOverdue" = true 
WHERE "returnDate" IS NULL AND "dueDate" < CURRENT_TIMESTAMP;
