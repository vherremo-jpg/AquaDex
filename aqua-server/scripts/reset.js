const fs = require('fs');
const { spawnSync } = require('child_process');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'prisma', 'dev.db');

function removeDb() {
  if (fs.existsSync(dbPath)) {
    console.log('🗑️ Eliminando', dbPath);
    try {
      fs.unlinkSync(dbPath);
    } catch (e) {
      console.error('No se pudo borrar dev.db:', e);
      process.exit(1);
    }
  } else {
    console.log('No existe dev.db, continuando...');
  }
}

function run(cmd, args) {
  console.log('> ' + [cmd].concat(args).join(' '));
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: true });
  if (r.status !== 0) {
    console.error(`Comando falló: ${cmd} ${args.join(' ')}`);
    process.exit(r.status || 1);
  }
}

(async () => {
  removeDb();
  // Aplicar migraciones existentes
  run('npx', ['prisma', 'migrate', 'deploy']);
  // Ejecutar seed
  run('npm', ['run', 'seed']);
  console.log('✅ Reset de la base de datos completo');
})();
