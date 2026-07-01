import { PrismaClient } from '@prisma/client';

// Singleton: evita abrir múltiples conexiones a SQLite durante el hot-reload de tsx watch.
export const prisma = new PrismaClient();
