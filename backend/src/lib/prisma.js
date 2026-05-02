// Shared Prisma client instance
// Exporting a single instance prevents multiple DB connections during development

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default prisma;
