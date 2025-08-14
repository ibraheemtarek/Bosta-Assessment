// Initializes and exports a singleton PrismaClient, handles graceful disconnect.
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

process.on('beforeExit', async () => {
  await prisma.$disconnect();
});
