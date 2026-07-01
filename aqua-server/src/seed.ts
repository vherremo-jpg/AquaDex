import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Borrando datos antiguos...');
  // Limpiamos la base de datos para evitar duplicados si lo ejecutas varias veces
  await prisma.marca.deleteMany({});
  await prisma.nadador.deleteMany({});
  await prisma.club.deleteMany({});

  console.log('🏢 Creando el club...');
  const clubCornellà = await prisma.club.create({
    data: {
      nombre: 'C.N. CORNELLA',
      codigoRFEN: '01234',
      piscinaSede: 'Can Millars, Cornellà de Llobregat',
      entrenador: 'Jose Salas',
    },
  });

  console.log('🏊‍♂️ Creando al nadador (Víctor)...');
  const victor = await prisma.nadador.create({
    data: {
      nombre: 'Victor Herrero',
      licencia: '48034439C',
      categoria: 'Máster +30',
      anoNacimiento: 1997,
      estiloPrincipal: 'Libres',
      clubId: clubCornellà.id, // Lo vinculamos al club mediante su ID generado
    },
  });

  console.log('⏱️ Añadiendo las mejores marcas...');
  const marcas = [
    { prueba: '50m Libres', tiempo: '27.01', fecha: '18/04/2026', lugar: 'Cornellà', nadadorId: victor.id },
    { prueba: '100m Libres', tiempo: '1:00.45', fecha: '22/03/2026', lugar: 'Cornellà', nadadorId: victor.id },
    { prueba: '200m Libres', tiempo: '2:34.10', fecha: '15/02/2026', lugar: 'Cornellà', nadadorId: victor.id },
  ];

  for (const m of marcas) {
    await prisma.marca.create({ data: m });
  }

  console.log('✨ ¡Base de datos sembrada con éxito!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });