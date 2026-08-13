/*
  Warnings:

  - A unique constraint covering the columns `[vehiculoId]` on the table `Driver` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "TipoVehiculo" AS ENUM ('MOTO', 'AUTO', 'CAMIONETA', 'VAN', 'CAMION', 'BICICLETA');

-- CreateEnum
CREATE TYPE "EstadoVehiculo" AS ENUM ('DISPONIBLE', 'EN_RUTA', 'MANTENIMIENTO', 'INACTIVO');

-- AlterTable
ALTER TABLE "Driver" ADD COLUMN     "vehiculoId" TEXT;

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sucursalId" TEXT,
    "placa" TEXT NOT NULL,
    "marca" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "anio" INTEGER,
    "color" TEXT,
    "tipo" "TipoVehiculo" NOT NULL,
    "capacidadKg" DOUBLE PRECISION,
    "soat" TEXT,
    "revisionTecnica" TEXT,
    "vencimientoSoat" TIMESTAMP(3),
    "vencimientoRevision" TIMESTAMP(3),
    "estado" "EstadoVehiculo" NOT NULL DEFAULT 'DISPONIBLE',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_placa_key" ON "Vehicle"("placa");

-- CreateIndex
CREATE INDEX "Vehicle_empresaId_idx" ON "Vehicle"("empresaId");

-- CreateIndex
CREATE INDEX "Vehicle_sucursalId_idx" ON "Vehicle"("sucursalId");

-- CreateIndex
CREATE UNIQUE INDEX "Driver_vehiculoId_key" ON "Driver"("vehiculoId");

-- CreateIndex
CREATE INDEX "Driver_vehiculoId_idx" ON "Driver"("vehiculoId");

-- AddForeignKey
ALTER TABLE "Driver" ADD CONSTRAINT "Driver_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_sucursalId_fkey" FOREIGN KEY ("sucursalId") REFERENCES "Sucursal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
