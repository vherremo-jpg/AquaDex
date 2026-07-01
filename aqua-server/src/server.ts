import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';

const fastify = Fastify({ logger: true });
const prisma = new PrismaClient();

fastify.register(cors, { origin: true });

// ENDPOINT NUEVO: Solo guarda lo que el navegador ya ha conseguido de forma limpia
fastify.post('/api/guardar-marcas-rfen', async (request, reply) => {
  const { marcas } = request.body as { marcas: any[] };

  if (!marcas || !Array.isArray(marcas) || marcas.length === 0) {
    return reply.status(400).send({ error: 'El JSON de marcas enviado está vacío o no es válido.' });
  }

  try {
    const primerRegistro = marcas[0];
    const nombreCompletoOficial = primerRegistro.nombre;
    const anoNacimiento = primerRegistro.fecha_nacimiento || 1997;
    const nombreClubOficial = primerRegistro.club || "C.N. CORNELLA";
    const identificadorUnico = String(primerRegistro.profile_id || '3027438');

    // 1. Upsert del Club
    const clubBD = await prisma.club.upsert({
      where: { id: 'club-dinamico-rfen-id' },
      update: { nombre: nombreClubOficial },
      create: {
        id: 'club-dinamico-rfen-id',
        nombre: nombreClubOficial,
        codigoRFEN: "01234",
        piscinaSede: "Can Millars, Cornellà de Llobregat",
        entrenador: "Jose Salas"
      }
    });

    // 2. Upsert del Nadador
    const nadadorBD = await prisma.nadador.upsert({
      where: { licencia: identificadorUnico },
      update: { nombre: nombreCompletoOficial, anoNacimiento },
      create: {
        nombre: nombreCompletoOficial,
        licencia: identificadorUnico,
        categoria: `Máster +${primerRegistro.age || '30'}`,
        anoNacimiento,
        estiloPrincipal: primerRegistro.estilo || "Varios",
        clubId: clubBD.id
      }
    });

    // 3. Limpieza de marcas previas para sobreescribir con las vigentes
    await prisma.marca.deleteMany({ where: { nadadorId: nadadorBD.id } });

    // 4. Mapeo masivo de tiempos
    const marcasMapeadas = marcas.map((marca: any) => {
      let tiempoLimpio = marca.value || "00:00.00";
      if (tiempoLimpio.startsWith('00:')) {
        tiempoLimpio = tiempoLimpio.substring(3);
        if (tiempoLimpio.startsWith('00:')) {
          tiempoLimpio = tiempoLimpio.substring(3);
        }
      }

      return {
        prueba: `${marca.estilo} (${marca.id_tipo_piscina || '25m'})`,
        tiempo: tiempoLimpio,
        fecha: marca.date || "01/01/2026",
        lugar: marca.location || "Sede Oficial",
        nadadorId: nadadorBD.id
      };
    });

    // Inserción en lote en SQLite
    await prisma.marca.createMany({ data: marcasMapeadas });

    return reply.status(200).send({
      success: true,
      mensaje: `¡Sincronización perfecta! El cliente descargó y el servidor almacenó ${marcasMapeadas.length} marcas oficiales para ${nombreCompletoOficial}.`
    });

  } catch (error: any) {
    fastify.log.error(error);
    return reply.status(500).send({ error: `Error al guardar en base de datos local: ${error.message}` });
  }
});

// Obtención de clubes
fastify.get('/api/clubs', async () => {
  return await prisma.club.findMany({
    include: { _count: { select: { nadadores: true } } }
  });
});

// Obtención de nadadores por club
fastify.get('/api/club/:clubId/nadadores', async (request, reply) => {
  const { clubId } = request.params as { clubId: string };
  const nadadores = await prisma.nadador.findMany({
    where: { clubId },
    select: { id: true, nombre: true, licencia: true, categoria: true, estiloPrincipal: true }
  });
  return nadadores;
});

// Creación de un nuevo nadador en el club
fastify.post('/api/club/:clubId/nadadores', async (request, reply) => {
  const { clubId } = request.params as { clubId: string };
  const {
    nombre,
    licencia,
    categoria,
    estiloPrincipal,
    anoNacimiento,
    pruebas
  } = request.body as {
    nombre?: string;
    licencia?: string;
    categoria?: string;
    estiloPrincipal?: string;
    anoNacimiento?: number;
    pruebas?: string[];
  };

  if (!nombre?.trim() || !licencia?.trim() || !categoria?.trim() || !estiloPrincipal?.trim()) {
    return reply.status(400).send({ error: 'Faltan campos obligatorios para crear el nadador.' });
  }

  const pruebasPorEstilo: Record<string, string[]> = {
    Libres: ['50 libres', '100 libres', '200 libres', '400 libres', '800 libres', '1500 libres'],
    Espalda: ['100 espalda', '200 espalda', '400 espalda'],
    Braza: ['100 braza', '200 braza', '400 braza'],
    Mariposa: ['100 mariposa', '200 mariposa', '400 mariposa']
  };

  const estiloLimpio = estiloPrincipal.trim();
  const opcionesValidas = pruebasPorEstilo[estiloLimpio];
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

  const licenciaExistente = await prisma.nadador.findUnique({ where: { licencia: licencia.trim() } });
  if (licenciaExistente) {
    return reply.status(409).send({ error: 'Ya existe un nadador con esa licencia.' });
  }

  const nuevoNadador = await prisma.nadador.create({
    data: {
      nombre: nombre.trim(),
      licencia: licencia.trim(),
      categoria: categoria.trim(),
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

// Creación de una nueva marca para un nadador o relevo
fastify.post('/api/nadador/:licencia/marcas', async (request, reply) => {
  const { licencia } = request.params as { licencia: string };
  const {
    prueba,
    tiempo,
    fecha,
    lugar,
    relevo,
    integrantes
  } = request.body as {
    prueba?: string;
    tiempo?: string;
    fecha?: string;
    lugar?: string;
    relevo?: boolean;
    integrantes?: string[];
  };

  if (!prueba?.trim() || !tiempo?.trim()) {
    return reply.status(400).send({ error: 'La prueba y el tiempo son obligatorios.' });
  }

  const nadadorPrincipal = await prisma.nadador.findUnique({ where: { licencia } });
  if (!nadadorPrincipal) {
    return reply.status(404).send({ error: 'Nadador principal no encontrado.' });
  }

  const participantesLicencias = [licencia];
  if (relevo && Array.isArray(integrantes)) {
    integrantes.forEach((item) => {
      const trimmed = String(item || '').trim();
      if (trimmed && !participantesLicencias.includes(trimmed)) {
        participantesLicencias.push(trimmed);
      }
    });
  }

  const participantes = await prisma.nadador.findMany({
    where: { licencia: { in: participantesLicencias } }
  });

  if (participantes.length !== participantesLicencias.length) {
    const encontrados = participantes.map((item) => item.licencia);
    const faltantes = participantesLicencias.filter((item) => !encontrados.includes(item));
    return reply.status(400).send({ error: `No se encontraron nadadores para las licencias: ${faltantes.join(', ')}` });
  }

  const currentYear = new Date().getFullYear();
  const getCategoriaRelevo = (sumEdad: number) => {
    if (sumEdad >= 200) return '200';
    if (sumEdad >= 160) return '+160';
    if (sumEdad >= 120) return '+120';
    if (sumEdad >= 100) return '+100';
    return 'Sub100';
  };

  const sumEdad = participantes.reduce((total, participante) => total + (currentYear - participante.anoNacimiento), 0);
  const categoriaRelevo = relevo ? getCategoriaRelevo(sumEdad) : undefined;
  const pruebaFinal = relevo ? `${prueba.trim()} (${categoriaRelevo})` : prueba.trim();
  const fechaFinal = fecha?.trim() ? fecha.trim() : new Date().toLocaleDateString('es-ES');
  const lugarFinal = lugar?.trim() ? lugar.trim() : 'Pendiente';

  const marcasData = participantes.map((participante) => ({
    prueba: pruebaFinal,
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

// Obtención de perfil de nadador por licencia
fastify.get('/api/nadador/:licencia', async (request, reply) => {
  const { licencia } = request.params as { licencia: string };
  const perfil = await prisma.nadador.findUnique({
    where: { licencia },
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

const start = async () => {
  try { await fastify.listen({ port: 4000 }); } catch (err) { process.exit(1); }
};
start();