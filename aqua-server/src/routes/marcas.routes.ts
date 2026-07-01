import type { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma.js';
import { getAge, relayCategory } from '../lib/categories.js';

export async function marcaRoutes(fastify: FastifyInstance) {
  // Nueva marca para un nadador, o para un relevo (varios códigos)
  fastify.post('/api/nadador/:codigo/marcas', async (request, reply) => {
    const { codigo } = request.params as { codigo: string };
    const {
      prueba,
      tiempo,
      fecha,
      lugar,
      relevo,
      integrantes,
      estilo,
      distancia,
      piscina,
      tipoRelevo
    } = request.body as {
      prueba?: string;
      tiempo?: string;
      fecha?: string;
      lugar?: string;
      relevo?: boolean;
      integrantes?: string[];
      estilo?: string;
      distancia?: number;
      piscina?: string;
      tipoRelevo?: string;
    };

    if (!prueba?.trim() || !tiempo?.trim()) {
      return reply.status(400).send({ error: 'La prueba y el tiempo son obligatorios.' });
    }

    const nadadorPrincipal = await prisma.nadador.findUnique({ where: { codigo } });
    if (!nadadorPrincipal) {
      return reply.status(404).send({ error: 'Nadador principal no encontrado.' });
    }

    const codigosParticipantes = [codigo];
    if (relevo) {
      if (!Array.isArray(integrantes) || integrantes.length === 0) {
        return reply.status(400).send({ error: 'El relevo requiere una lista de códigos de integrantes.' });
      }

      integrantes.forEach((item) => {
        const trimmed = String(item || '').trim();
        if (trimmed && !codigosParticipantes.includes(trimmed)) {
          codigosParticipantes.push(trimmed);
        }
      });
    }

    const participantes = await prisma.nadador.findMany({
      where: { codigo: { in: codigosParticipantes } }
    });

    if (participantes.length !== codigosParticipantes.length) {
      const encontrados = participantes.map((item) => item.codigo);
      const faltantes = codigosParticipantes.filter((item) => !encontrados.includes(item));
      return reply.status(400).send({ error: `No se encontraron nadadores para los códigos: ${faltantes.join(', ')}` });
    }

    const sumEdad = participantes.reduce((total, participante) => total + getAge(participante.anoNacimiento), 0);

    if (relevo && tipoRelevo) {
      const sexCounts = participantes.reduce(
        (acc, participante) => {
          const sexo = participante.sexo?.toUpperCase();
          if (sexo === 'M') acc.m += 1;
          if (sexo === 'F') acc.f += 1;
          return acc;
        },
        { m: 0, f: 0 }
      );

      if (tipoRelevo === 'Mixto' && (sexCounts.m !== 2 || sexCounts.f !== 2)) {
        return reply.status(400).send({ error: 'El relevo mixto requiere exactamente 2 nadadores M y 2 nadadores F.' });
      }
      if (tipoRelevo === 'Masculino' && sexCounts.f > 0) {
        return reply.status(400).send({ error: 'El relevo masculino requiere 4 nadadores masculinos.' });
      }
      if (tipoRelevo === 'Femenino' && sexCounts.m > 0) {
        return reply.status(400).send({ error: 'El relevo femenino requiere 4 nadadoras femeninas.' });
      }
    }

    const categoriaRelevo = relevo ? relayCategory(sumEdad) : undefined;
    const fechaFinal = fecha?.trim() ? fecha.trim() : new Date().toLocaleDateString('es-ES');
    const lugarFinal = lugar?.trim() ? lugar.trim() : 'Pendiente';

    const marcasData = participantes.map((participante) => ({
      prueba: prueba.trim(),
      estilo: estilo?.trim() || undefined,
      distancia: distancia || undefined,
      piscina: piscina?.trim() || undefined,
      esRelevo: Boolean(relevo),
      tipoRelevo: tipoRelevo?.trim(),
      relevoCategoria: categoriaRelevo,
      sumEdad: relevo ? sumEdad : undefined,
      tiempo: tiempo.trim(),
      fecha: fechaFinal,
      lugar: lugarFinal,
      nadadorId: participante.id
    }));

    await prisma.marca.createMany({ data: marcasData });

    return reply.status(201).send({
      success: true,
      created: marcasData.length,
      categoriaRelevo,
      sumEdad
    });
  });

  // Edición de una marca existente
  fastify.put('/api/marca/:marcaId', async (request, reply) => {
    const { marcaId } = request.params as { marcaId: string };
    const { prueba, tiempo, fecha, lugar } = request.body as {
      prueba?: string;
      tiempo?: string;
      fecha?: string;
      lugar?: string;
    };

    if (!prueba?.trim() || !tiempo?.trim()) {
      return reply.status(400).send({ error: 'La prueba y el tiempo son obligatorios.' });
    }

    const marca = await prisma.marca.findUnique({ where: { id: marcaId } });
    if (!marca) {
      return reply.status(404).send({ error: 'Marca no encontrada.' });
    }

    const actualizado = await prisma.marca.update({
      where: { id: marcaId },
      data: {
        prueba: prueba.trim(),
        tiempo: tiempo.trim(),
        fecha: fecha?.trim() ? fecha.trim() : marca.fecha,
        lugar: lugar?.trim() ? lugar.trim() : marca.lugar
      }
    });

    return reply.status(200).send(actualizado);
  });
}
