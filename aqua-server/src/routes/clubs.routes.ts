import type { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma.js';

export async function clubRoutes(fastify: FastifyInstance) {
  // Listado de clubes con el nº de nadadores de cada uno
  fastify.get('/api/clubs', async () => {
    return prisma.club.findMany({
      include: { _count: { select: { nadadores: true } } }
    });
  });
}
