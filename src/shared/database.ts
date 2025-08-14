// Initializes and exports a singleton PrismaClient, handles graceful disconnect.
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export const book = prisma.book;
export const loan = prisma.loan;
export const borrower = prisma.borrower;

process.on("beforeExit", async () => {
  await prisma.$disconnect();
});
