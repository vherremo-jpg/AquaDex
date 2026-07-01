import type { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma.js';
import { individualCategory } from '../lib/categories.js';
import { generateSwimmerCode } from '../lib/ids.js';

const PRUEBAS_POR_ESTILO: Record<string, string[]> = {
  Libres: ['50 libres', '100 libres', '200 libres', '400 libres', '800 libres', '1500 libres'],
  Espalda: ['100 espalda', '200 espalda', '400 espalda'],
  Braza: ['100 braza', '200 braza', '400 braza'],
  Mariposa: ['100 mariposa', '200 mariposa', '400 mariposa']
};

export async function nadadorRoutes(fastify: FastifyInstance) {
  // Búsqueda de nadadores por lista de códigos (?codigos=A1B2C3,D4E5F6)
  fastify.get('/api/nadadores', async (request, reply) => {
    const { codigos } = request.query as { codigos?: string };
    if (!codigos) {
      return reply.status(400).send({ error: 'Debes enviar el parámetro codigos.' });
    }

    const lista = String(codigos)
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    return prisma.nadador.findMany({
      where: { codigo: { in: lista } },
      select: { codigo: true, anoNacimiento: true, sexo: true, nombre: true }
    });
  });

  // Nadadores de un club
  fastify.get('/api/club/:clubId/nadadores', async (request) => {
    const { clubId } = request.params as { clubId: string };
    return prisma.nadador.findMany({
      where: { clubId },
      select: { id: true, nombre: true, codigo: true, categoria: true, estiloPrincipal: true, sexo: true, anoNacimiento: true }
    });
  });

  // Alta de un nuevo nadador en un club. El código identificador se genera solo.
  fastify.post('/api/club/:clubId/nadadores', async (request, reply) => {
    const { clubId } = request.params as { clubId: string };
    const { nombre, estiloPrincipal, anoNacimiento, sexo, pruebas } = request.body as {
      nombre?: string;
      estiloPrincipal?: string;
      anoNacimiento?: number;
      sexo?: string;
      pruebas?: string[];
    };

    if (!nombre?.trim() || !sexo?.trim() || !estiloPrincipal?.trim()) {
      return reply.status(400).send({ error: 'Faltan campos obligatorios para crear el nadador.' });
    }

    const sexoFinal = sexo.trim().toUpperCase();
    if (!['M', 'F'].includes(sexoFinal)) {
      return reply.status(400).send({ error: 'Sexo inválido. Usa M o F.' });
    }

    const estiloLimpio = estiloPrincipal.trim();
    const opcionesValidas = PRUEBAS_POR_ESTILO[estiloLimpio];
    if (!opcionesValidas) {
      return reply.status(400).send({ error: 'Estilo no válido. Usa Libres, Espalda, Braza o Mariposa.' });
    }

    const pruebasValidas = Array.isArray(pruebas)
      ? pruebas
          .filter((prueba) => typeof prueba === 'string')
          .map((prueba) => prueba.trim())
          .filter((prueba) => prueba.length > 0 && opcionesValidas.includes(prueba))
      : [];

    if (Array.isArray(pruebas) && pruebas.length > 0 && pruebasValidas.length === 0) {
      return reply.status(400).send({ error: 'Las pruebas seleccionadas no son válidas para el estilo elegido.' });
    }

    const clubExistente = await prisma.club.findUnique({ where: { id: clubId } });
    if (!clubExistente) {
      return reply.status(404).send({ error: 'Club no encontrado.' });
    }

    const codigo = await generateSwimmerCode();

    const nuevoNadador = await prisma.nadador.create({
      data: {
        nombre: nombre.trim(),
        codigo,
        sexo: sexoFinal,
        categoria: individualCategory(Number(anoNacimiento || 1990)),
        estiloPrincipal: estiloLimpio,
        anoNacimiento: Number(anoNacimiento || 1990),
        clubId
      }
    });

    const marcasData = pruebasValidas.map((prueba) => ({
      prueba,
      tiempo: '00:00.00',
      fecha: new Date().toLocaleDateString('es-ES'),
      lugar: 'Pendiente',
      nadadorId: nuevoNadador.id
    }));

    if (marcasData.length > 0) {
      await prisma.marca.createMany({ data: marcasData });
    }

    return reply.status(201).send(nuevoNadador);
  });

  // Actualización de datos de un nadador
  fastify.put('/api/nadador/:codigo', async (request, reply) => {
    const { codigo } = request.params as { codigo: string };
    const { nombre, sexo, estiloPrincipal, anoNacimiento } = request.body as {
      nombre?: string;
      sexo?: string;
      estiloPrincipal?: string;
      anoNacimiento?: number;
    };

    if (!nombre?.trim() || !sexo?.trim() || !estiloPrincipal?.trim() || !anoNacimiento) {
      return reply.status(400).send({ error: 'Faltan campos obligatorios para actualizar el nadador.' });
    }

    const sexoFinal = sexo.trim().toUpperCase();
    if (!['M', 'F'].includes(sexoFinal)) {
      return reply.status(400).send({ error: 'Sexo inválido. Usa M o F.' });
    }

    const nadador = await prisma.nadador.findUnique({ where: { codigo } });
    if (!nadador) {
      return reply.status(404).send({ error: 'Nadador no encontrado.' });
    }

    const actualizado = await prisma.nadador.update({
      where: { codigo },
      data: {
        nombre: nombre.trim(),
        sexo: sexoFinal,
        estiloPrincipal: estiloPrincipal.trim(),
        anoNacimiento: Number(anoNacimiento),
        categoria: individualCategory(Number(anoNacimiento))
      }
    });

    return reply.status(200).send(actualizado);
  });

  // Perfil completo de un nadador (club + marcas)
  fastify.get('/api/nadador/:codigo', async (request, reply) => {
    const { codigo } = request.params as { codigo: string };
    const perfil = await prisma.nadador.findUnique({
      where: { codigo },
      include: {
        club: { select: { nombre: true, piscinaSede: true, entrenador: true } },
        marcas: { select: { id: true, prueba: true, tiempo: true, fecha: true, lugar: true } }
      }
    });

    if (!perfil) {
      return reply.status(404).send({ error: 'Nadador no encontrado' });
    }

    return perfil;
  });
}
