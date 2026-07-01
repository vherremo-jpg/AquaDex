import type { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma.js';
import { generateSwimmerCode } from '../lib/ids.js';

/**
 * Limpia el formato de tiempo que llega desde el scraper de la RFEN
 * (a veces trae ceros de horas/minutos de más, p.ej. "00:00:27.45").
 */
const limpiarTiempo = (valor: string | undefined): string => {
  let tiempo = valor || '00:00.00';
  while (tiempo.startsWith('00:') && tiempo.length > 5) {
    tiempo = tiempo.substring(3);
  }
  return tiempo;
};

export async function rfenRoutes(fastify: FastifyInstance) {
  // Importa marcas oficiales descargadas del portal de la RFEN.
  // rfenProfileId identifica al nadador en el sistema externo; el `codigo`
  // interno de AquaDex se genera solo la primera vez y nunca cambia.
  fastify.post('/api/guardar-marcas-rfen', async (request, reply) => {
    const { marcas } = request.body as { marcas: any[] };

    if (!marcas || !Array.isArray(marcas) || marcas.length === 0) {
      return reply.status(400).send({ error: 'El JSON de marcas enviado está vacío o no es válido.' });
    }

    try {
      const primerRegistro = marcas[0];
      const nombreCompletoOficial = primerRegistro.nombre;
      const anoNacimiento = primerRegistro.fecha_nacimiento || 1997;
      const nombreClubOficial = primerRegistro.club || 'C.N. CORNELLA';
      const rfenProfileId = String(primerRegistro.profile_id || '3027438');

      const clubBD = await prisma.club.upsert({
        where: { id: 'club-dinamico-rfen-id' },
        update: { nombre: nombreClubOficial },
        create: {
          id: 'club-dinamico-rfen-id',
          nombre: nombreClubOficial,
          codigoRFEN: '01234',
          piscinaSede: 'Can Millars, Cornellà de Llobregat',
          entrenador: 'Jose Salas'
        }
      });

      const nadadorExistente = await prisma.nadador.findUnique({ where: { rfenProfileId } });
      const codigo = nadadorExistente?.codigo ?? (await generateSwimmerCode());

      const nadadorBD = await prisma.nadador.upsert({
        where: { rfenProfileId },
        update: { nombre: nombreCompletoOficial, anoNacimiento },
        create: {
          nombre: nombreCompletoOficial,
          codigo,
          rfenProfileId,
          categoria: `Máster +${primerRegistro.age || '30'}`,
          anoNacimiento,
          estiloPrincipal: primerRegistro.estilo || 'Varios',
          clubId: clubBD.id
        }
      });

      // Sustituimos las marcas anteriores por las vigentes que llegan del scraper.
      await prisma.marca.deleteMany({ where: { nadadorId: nadadorBD.id } });

      const marcasMapeadas = marcas.map((marca: any) => ({
        prueba: `${marca.estilo} (${marca.id_tipo_piscina || '25m'})`,
        tiempo: limpiarTiempo(marca.value),
        fecha: marca.date || '01/01/2026',
        lugar: marca.location || 'Sede Oficial',
        nadadorId: nadadorBD.id
      }));

      await prisma.marca.createMany({ data: marcasMapeadas });

      return reply.status(200).send({
        success: true,
        codigo: nadadorBD.codigo,
        mensaje: `Sincronización completa: ${marcasMapeadas.length} marcas oficiales guardadas para ${nombreCompletoOficial}.`
      });
    } catch (error: any) {
      fastify.log.error(error);
      return reply.status(500).send({ error: `Error al guardar en base de datos local: ${error.message}` });
    }
  });
}
