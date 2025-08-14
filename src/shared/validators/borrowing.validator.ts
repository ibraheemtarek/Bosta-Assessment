// Zod schemas for creating a loan and returning a loan.
import { z } from "zod";

export const createLoanSchema = z.object({
    bookId: z.number().int().positive(),
    borrowerId: z.number().int().positive(),
    dueDate: z.coerce.date().refine(date => date > new Date(), {
      message: 'Due date must be in the future',
    }),
  });
  
  export const returnLoanSchema = z.object({
    returnDate: z.coerce.date(),
  });