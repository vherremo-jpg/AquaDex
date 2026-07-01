# Aqua-server — Workflow de base

Este README explica cómo trabajar con la base de datos local (SQLite) usando Prisma (v4) y los comandos útiles para desarrollo.

Requisitos
- Node.js (v16+ recommended; tu repo usa Node 24+ ok)
- npm

Comandos básicos (desde la carpeta `aqua-server`)

Instalar dependencias:

```bash
cd d:/projects/AquaDex/aqua-server
npm install
```

Generar Prisma Client (si cambias el `schema.prisma`):

```bash
npm run prisma:generate
# o
npx prisma generate
```

Aplicar migraciones (modo desarrollo):

```bash
npm run migrate:dev
# interactivo: creará/actualizará dev.db y el cliente
```

Aplicar migraciones en entornos no interactivos (producción):

```bash
npm run migrate:deploy
```

Abrir Prisma Studio (UI para explorar la DB):

```bash
npm run studio
# abre http://localhost:5555/ en el navegador
```

Sembrar datos de ejemplo (seed):

```bash
npm run seed
# ejecuta src/seed.ts usando tsx
```

Copias de seguridad y restauración (SQLite)
- Hacer backup: simplemente copia el fichero `prisma/dev.db` a otra ubicación.

```bash
# PowerShell
Copy-Item .\prisma\dev.db ..\backups\dev-$(Get-Date -Format yyyyMMdd_HHmmss).db
```

- Restaurar: sustituye `prisma/dev.db` por la copia y vuelve a ejecutar migraciones si es necesario.

Buenas prácticas
- No versionar `prisma/dev.db` en git. Añade una entrada en `.gitignore` si no está ya.
- Mantén `schema.prisma` y las migraciones en el repo (estas sí deben versionarse).
- Usa `npm run seed` para poblar la DB con datos de ejemplo durante el desarrollo.

Siguientes pasos sugeridos
- Añadir un `scripts/test` que levante una DB en memoria y ejecute tests.
- Preparar una guía de migración a Postgres cuando quieras llevar esto a producción.

Archivos relevantes
- `prisma/schema.prisma` — definición del modelo y datasource
- `prisma/migrations/` — migraciones
- `src/seed.ts` — script para poblar la DB con datos de ejemplo

Si quieres, creo un `README.md` también en la raíz del repo `AquaDex` con referencia al monorepo.
