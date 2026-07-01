# AquaDex
<<<<<<< Updated upstream
Swim timer app
=======

Monorepo con dos proyectos:

- **`aqua-server/`** — API en Fastify + Prisma (SQLite).
- **`aquadex/`** — Frontend en React + Vite + TypeScript.

## Arranque en desarrollo (2 terminales)

```bash
# Terminal 1: backend
cd aqua-server
npm install
npm run setup   # migra la base de datos
npm run seed     # datos de ejemplo (opcional)
npm run dev       # http://localhost:4000

# Terminal 2: frontend
cd aquadex
npm install
cp .env.example .env   # ajusta VITE_API_URL si tu backend no está en :4000
npm run dev              # http://localhost:5173
```

Si el frontend muestra "no se pudo contactar con AquaServer", revisa el README
de `aqua-server/` — tiene una sección dedicada a ese error.

## Nota sobre `package.json` de la raíz

Este `package.json` de la raíz trae dependencias de scraping (`axios`,
`cheerio`, `puppeteer`, `ogl`) pero no hay ningún script en el repo que las
use. Si son de un scraper que vive fuera del repo, considera moverlas a un
paquete propio (p.ej. `scraper/package.json`) para que quede claro a qué
proyecto pertenecen; si ya no se usan, puedes borrarlas para aligerar el
`npm install` de la raíz.
>>>>>>> Stashed changes
