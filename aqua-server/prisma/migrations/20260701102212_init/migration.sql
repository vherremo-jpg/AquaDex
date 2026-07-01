-- CreateTable
CREATE TABLE "Club" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nombre" TEXT NOT NULL,
    "codigoRFEN" TEXT NOT NULL,
    "piscinaSede" TEXT NOT NULL,
    "entrenador" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Nadador" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nombre" TEXT NOT NULL,
    "licencia" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "anoNacimiento" INTEGER NOT NULL,
    "estiloPrincipal" TEXT NOT NULL,
    "clubId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Nadador_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "Club" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Marca" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prueba" TEXT NOT NULL,
    "tiempo" TEXT NOT NULL,
    "fecha" TEXT NOT NULL,
    "lugar" TEXT NOT NULL,
    "nadadorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Marca_nadadorId_fkey" FOREIGN KEY ("nadadorId") REFERENCES "Nadador" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Club_nombre_key" ON "Club"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Nadador_licencia_key" ON "Nadador"("licencia");
