import Fastify from 'fastify';
import cors from '@fastify/cors';

const PORT = Number(process.env.PORT) || 4000;

const fastify = Fastify({ logger: true });

async function main() {
  await fastify.register(cors, { origin: true });

  // Imports dinámicos: si @prisma/client no está generado, el error salta aquí
  // dentro del try/catch de abajo en vez de tumbar el proceso con un stack
  // trace críptico antes de que podamos explicar qué ha pasado.
  const { clubRoutes } = await import('./routes/clubs.routes.js');
  const { nadadorRoutes } = await import('./routes/nadadores.routes.js');
  const { marcaRoutes } = await import('./routes/marcas.routes.js');
  const { rfenRoutes } = await import('./routes/rfen.routes.js');

  await fastify.register(clubRoutes);
  await fastify.register(nadadorRoutes);
  await fastify.register(marcaRoutes);
  await fastify.register(rfenRoutes);

  await fastify.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`✅ AquaServer escuchando en http://localhost:${PORT}`);
}

main().catch((err) => {
  // Antes este error se tragaba con process.exit(1) sin explicar nada.
  // Los dos motivos más comunes de fallo al arrancar son:
  //  1) Prisma Client no generado -> ejecuta "npm run prisma:generate"
  //  2) El puerto 4000 ya está en uso por otro proceso
  const mensaje = String(err?.message || err);
  console.error('\n❌ AquaServer no pudo arrancar.');

  if (mensaje.includes('did not initialize') || mensaje.includes('@prisma/client')) {
    console.error('   Causa: Prisma Client no está generado.');
    console.error('   Solución: ejecuta "npm run prisma:generate" y vuelve a intentarlo.\n');
  } else if (mensaje.includes('EADDRINUSE')) {
    console.error(`   Causa: el puerto ${PORT} ya está en uso por otro proceso.`);
    console.error('   Solución: cierra ese proceso o arranca con PORT=4001 npm run dev\n');
  } else {
    console.error(`   Detalle: ${mensaje}\n`);
  }

  process.exit(1);
});
