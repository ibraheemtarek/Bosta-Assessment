// Zod schemas for creating and updating borrowers.
import { z } from "zod";

export const createBorrowerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  maxBooks: z
    .number()
    .int()
    .positive("Max books must be positive")
    .optional()
    .default(3),
});

export const updateBorrowerSchema = createBorrowerSchema.partial().refine(
  (data) => {
    if (data.maxBooks !== undefined) {
      return data.maxBooks > 0;
    }
    return true;
  },
  {
    message: "Max books must be positive",
    path: ["maxBooks"],
  }
);
