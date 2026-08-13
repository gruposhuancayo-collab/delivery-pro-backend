-- CreateEnum
CREATE TYPE "EstadoDriver" AS ENUM ('DISPONIBLE', 'OCUPADO', 'DESCANSO', 'INACTIVO');

-- CreateTable
CREATE TABLE "Driver" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sucursalId" TEXT,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "dni" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "licencia" TEXT NOT NULL,
    "categoriaLicencia" TEXT NOT NULL,
    "fechaVencimientoLicencia" TIMESTAMP(3) NOT NULL,
    "estado" "EstadoDriver" NOT NULL DEFAULT 'DISPONIBLE',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Driver_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Driver_dni_key" ON "Driver"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "Driver_licencia_key" ON "Driver"("licencia");

-- CreateIndex
CREATE INDEX "Driver_empresaId_idx" ON "Driver"("empresaId");

-- CreateIndex
CREATE INDEX "Driver_sucursalId_idx" ON "Driver"("sucursalId");

-- AddForeignKey
ALTER TABLE "Driver" ADD CONSTRAINT "Driver_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Driver" ADD CONSTRAINT "Driver_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
