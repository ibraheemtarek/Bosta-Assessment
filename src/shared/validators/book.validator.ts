// Zod schemas for creating and updating books.
import { z } from "zod";

export const createBookSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    author: z.string().min(1, "Author is required"),
    isbn: z.string().min(1, "ISBN is required"),
    totalQuantity: z.number().int().positive("Total quantity must be positive"),
    availableQuantity: z
      .number()
      .int()
      .min(0, "Available quantity cannot be negative"),
    shelf: z.string().min(1, "Shelf is required"),
  })
  .refine((data) => data.availableQuantity <= data.totalQuantity, {
    message: "Available quantity cannot exceed total quantity",
    path: ["availableQuantity"],
  });

export const updateBookSchema = createBookSchema.partial().refine(
  (data) => {
    if (
      data.totalQuantity !== undefined &&
      data.availableQuantity !== undefined
    ) {
      return data.availableQuantity <= data.totalQuantity;
    }
    if (
      data.totalQuantity !== undefined &&
      data.availableQuantity === undefined
    ) {
      // If only totalQuantity is updated, we need to check against current availableQuantity
      return true; // This will be validated at service level
    }
    return true;
  },
  {
    message: "Available quantity cannot exceed total quantity",
    path: ["availableQuantity"],
  }
);
