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

  const getCategoryFromYear = (year: number) => {
    const age = new Date().getFullYear() - year;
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

  console.log('🏊‍♂️ Creando al nadador (Víctor)...');
  const victor = await prisma.nadador.create({
    data: {
      nombre: 'Victor Herrero',
      licencia: '48034439C',
      sexo: 'M',
      categoria: getCategoryFromYear(1997),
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