// Zod schemas for creating a loan and returning a loan.
import { z } from "zod";

// We accept days (default 14) to compute due date in the service layer.
export const borrowBookSchema = z.object({
  bookId: z.number().int().positive(),
  borrowerId: z.number().int().positive(),
  days: z.number().int().positive().max(60).optional().default(14),
});

export const returnLoanSchema = z.object({
  loanId: z.number().int().positive(),
});
