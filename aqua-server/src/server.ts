import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';

const fastify = Fastify({ logger: true });
const prisma = new PrismaClient();

fastify.register(cors, { origin: true });

const getCurrentYear = () => new Date().getFullYear();
const getAge = (birthYear: number) => getCurrentYear() - birthYear;

const individualCategory = (age: number) => {
  if (age < 20) return 'Júnior';
  if (age >= 20 && age <= 24) return 'Pre-Master';
  if (age >= 25 && age <= 29) return 'A (25-29)';
  if (age >= 30 && age <= 34) return 'B (30-34)';
  if (age >= 35 && age <= 39) return 'C (35-39)';
  if (age >= 40 && age <= 44) return 'D (40-44)';
  if (age >= 45 && age <= 49) return 'E (45-49)';
  if (age >= 50 && age <= 54) return 'F (50-54)';
  if (age >= 55 && age <= 59) return 'G (55-59)';
  if (age >= 60 && age <= 64) return 'H (60-64)';
  if (age >= 65 && age <= 69) return 'I (65-69)';
  if (age >= 70 && age <= 74) return 'J (70-74)';
  if (age >= 75 && age <= 79) return 'K (75-79)';
  if (age >= 80 && age <= 84) return 'L (80-84)';
  return `M+ (${age})`;
};

const relayCategory = (sumEdad: number) => {
  if (sumEdad >= 320 && sumEdad <= 359) return '320-359';
  if (sumEdad >= 280 && sumEdad <= 319) return '280-319';
  if (sumEdad >= 240 && sumEdad <= 279) return '240-279';
  if (sumEdad >= 200 && sumEdad <= 239) return '200-239';
  if (sumEdad >= 160 && sumEdad <= 199) return '160-199';
  if (sumEdad >= 120 && sumEdad <= 159) return '120-159';
  if (sumEdad >= 100 && sumEdad <= 119) return '100-119';
  return sumEdad < 100 ? 'Sub100' : '360+';
};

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

fastify.get('/api/nadadores', async (request, reply) => {
  const { licencias } = request.query as { licencias?: string };
  if (!licencias) {
    return reply.status(400).send({ error: 'Debes enviar el parámetro licencias.' });
  }
  const lista = String(licencias)
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const nadadores = await prisma.nadador.findMany({
    where: { licencia: { in: lista } },
    select: { licencia: true, anoNacimiento: true, sexo: true, nombre: true }
  });

  return nadadores;
});

// Obtención de nadadores por club
fastify.get('/api/club/:clubId/nadadores', async (request, reply) => {
  const { clubId } = request.params as { clubId: string };
  const nadadores = await prisma.nadador.findMany({
    where: { clubId },
    select: { id: true, nombre: true, licencia: true, categoria: true, estiloPrincipal: true, sexo: true, anoNacimiento: true }
  });
  return nadadores;
});

// Creación de un nuevo nadador en el club
fastify.post('/api/club/:clubId/nadadores', async (request, reply) => {
  const { clubId } = request.params as { clubId: string };
  const {
    nombre,
    licencia,
    estiloPrincipal,
    anoNacimiento,
    sexo,
    pruebas
  } = request.body as {
    nombre?: string;
    licencia?: string;
    estiloPrincipal?: string;
    anoNacimiento?: number;
    sexo?: string;
    pruebas?: string[];
  };

  if (!nombre?.trim() || !licencia?.trim() || !sexo?.trim() || !estiloPrincipal?.trim()) {
    return reply.status(400).send({ error: 'Faltan campos obligatorios para crear el nadador.' });
  }

  const sexoFinal = sexo.trim().toUpperCase();
  if (!['M', 'F'].includes(sexoFinal)) {
    return reply.status(400).send({ error: 'Sexo inválido. Usa M o F.' });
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

// Creación de una nueva marca para un nadador o relevo
fastify.post('/api/nadador/:licencia/marcas', async (request, reply) => {
  const { licencia } = request.params as { licencia: string };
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

  const nadadorPrincipal = await prisma.nadador.findUnique({ where: { licencia } });
  if (!nadadorPrincipal) {
    return reply.status(404).send({ error: 'Nadador principal no encontrado.' });
  }

  const participantesLicencias = [licencia];
  if (relevo) {
    if (!Array.isArray(integrantes) || integrantes.length === 0) {
      return reply.status(400).send({ error: 'El relevo requiere una lista de licencias de integrantes.' });
    }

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
      return reply.status(400).send({ error: 'El relevo femenino requiere 4 nadadores femeninos.' });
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

// Actualización de datos de un nadador
fastify.put('/api/nadador/:licencia', async (request, reply) => {
  const { licencia } = request.params as { licencia: string };
  const {
    nombre,
    sexo,
    estiloPrincipal,
    anoNacimiento
  } = request.body as {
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

  const nadador = await prisma.nadador.findUnique({ where: { licencia } });
  if (!nadador) {
    return reply.status(404).send({ error: 'Nadador no encontrado.' });
  }

  const categoriaFinal = individualCategory(Number(anoNacimiento));

  const actualizado = await prisma.nadador.update({
    where: { licencia },
    data: {
      nombre: nombre.trim(),
      sexo: sexoFinal,
      estiloPrincipal: estiloPrincipal.trim(),
      anoNacimiento: Number(anoNacimiento),
      categoria: categoriaFinal
    }
  });

  return reply.status(200).send(actualizado);
});

// Actualización de una marca existente
fastify.put('/api/marca/:marcaId', async (request, reply) => {
  const { marcaId } = request.params as { marcaId: string };
  const {
    prueba,
    tiempo,
    fecha,
    lugar
  } = request.body as {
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