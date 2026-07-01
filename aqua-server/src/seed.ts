import { prisma } from './lib/prisma.js';
import { individualCategory, getAge } from './lib/categories.js';
import { generateSwimmerCode } from './lib/ids.js';

async function main() {
  console.log('🌱 Borrando datos antiguos...');
  await prisma.marca.deleteMany({});
  await prisma.nadador.deleteMany({});
  await prisma.club.deleteMany({});

  console.log('🏢 Creando el club...');
  const clubCornella = await prisma.club.create({
    data: {
      nombre: 'C.N. CORNELLA',
      codigoRFEN: '01234',
      piscinaSede: 'Can Millars, Cornellà de Llobregat',
      entrenador: 'Jose Salas'
    }
  });

  console.log('🏊‍♂️ Creando nadador de ejemplo...');
  const anoNacimiento = 1997;
  const codigo = await generateSwimmerCode();

  const nadador = await prisma.nadador.create({
    data: {
      nombre: 'Nadador de Ejemplo',
      codigo,
      sexo: 'M',
      categoria: individualCategory(getAge(anoNacimiento)),
      anoNacimiento,
      estiloPrincipal: 'Libres',
      clubId: clubCornella.id
    }
  });

  console.log(`   Código asignado: ${codigo}`);

  console.log('⏱️ Añadiendo marcas de ejemplo...');
  const marcas = [
    { prueba: '50m Libres', tiempo: '27.01', fecha: '18/04/2026', lugar: 'Cornellà', nadadorId: nadador.id },
    { prueba: '100m Libres', tiempo: '1:00.45', fecha: '22/03/2026', lugar: 'Cornellà', nadadorId: nadador.id },
    { prueba: '200m Libres', tiempo: '2:34.10', fecha: '15/02/2026', lugar: 'Cornellà', nadadorId: nadador.id }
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
