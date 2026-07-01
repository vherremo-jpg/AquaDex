const fs = require('fs');
const path = require('path');

// Config
const dbPath = path.join(__dirname, '..', 'prisma', 'dev.db');
const backupsDir = path.join(__dirname, '..', 'backups');
const keepLast = 7; // number of backups to retain

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function timestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function makeBackup() {
  if (!fs.existsSync(dbPath)) {
    console.error('Database file not found:', dbPath);
    process.exitCode = 2;
    return;
  }

  ensureDir(backupsDir);

  const dest = path.join(backupsDir, `dev_${timestamp()}.db`);
  fs.copyFileSync(dbPath, dest);
  console.log('Backup created:', dest);

  // Prune old backups keeping only the most recent `keepLast`
  const items = fs.readdirSync(backupsDir)
    .map((name) => ({ name, time: fs.statSync(path.join(backupsDir, name)).mtimeMs }))
    .sort((a, b) => b.time - a.time);

  const toRemove = items.slice(keepLast);
  for (const item of toRemove) {
    try {
      fs.unlinkSync(path.join(backupsDir, item.name));
      console.log('Pruned old backup:', item.name);
    } catch (err) {
      console.warn('Failed to remove', item.name, err.message);
    }
  }
}

if (require.main === module) {
  makeBackup();
}

module.exports = { makeBackup };
