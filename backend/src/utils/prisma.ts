import { PrismaClient } from "@prisma/client";

// Single Prisma client instance shared across the app
export const prisma = new PrismaClient();

