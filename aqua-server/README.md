# Aqua-server — Workflow de base

Este README explica cómo trabajar con la base de datos local (SQLite) usando Prisma (v4) y los comandos útiles para desarrollo.

Requisitos
- Node.js (v16+ recommended; tu repo usa Node 24+ ok)
- npm

## Arranque rápido (primera vez)

```bash
cd aqua-server
npm install        # ya ejecuta "prisma generate" automáticamente (postinstall)
npm run setup       # aplica las migraciones a dev.db
npm run seed        # datos de ejemplo (opcional)
npm run dev          # arranca Fastify en http://localhost:4000
```

## "⚠️ Fallo en AquaServer. Asegúrate de tener Fastify encendido."

Este mensaje lo muestra el frontend cuando no consigue hacer `fetch` al backend.
Casi siempre es una de estas dos causas:

1. **El backend no está arrancado.** Tienes que tener `npm run dev` corriendo en
   `aqua-server` en una terminal aparte, a la vez que el frontend.
2. **Prisma Client no se generó.** Si clonaste el repo o borraste `node_modules`,
   ejecuta `npm run prisma:generate` (esto ya ocurre solo tras `npm install`
   gracias al script `postinstall`, pero si algo se saltó ese paso, este es el
   arreglo). El propio backend ahora imprime en consola cuál de las dos causas
   es más probable en vez de morir en silencio.

Comandos básicos (desde la carpeta `aqua-server`)

Instalar dependencias:

```bash
cd aqua-server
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
- `src/routes/` — endpoints agrupados por recurso (clubs, nadadores, marcas, RFEN)
- `src/lib/` — utilidades compartidas (Prisma client, categorías, generador de códigos)

## Identificador de nadador: `codigo` en vez de `licencia`

El campo `licencia` (que guardaba el DNI/nº de licencia federativa) se ha eliminado
por completo. Cada nadador ahora recibe un `codigo` corto generado automáticamente
al crearlo (6 caracteres, ej. `K7F3PQ`), que es lo que se usa en las URLs y llamadas
a la API (`/api/nadador/:codigo`). No hace falta introducirlo a mano.

Si necesitas enlazar un nadador con su perfil oficial de la RFEN para el
importador de marcas, usa el campo opcional `rfenProfileId` — es independiente
del `codigo` interno de la app.

Si quieres, creo un `README.md` también en la raíz del repo `AquaDex` con referencia al monorepo.
