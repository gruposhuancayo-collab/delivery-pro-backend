/*
  Warnings:

  - A unique constraint covering the columns `[usuarioId]` on the table `Driver` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Driver" ADD COLUMN     "usuarioId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Driver_usuarioId_key" ON "Driver"("usuarioId");

-- AddForeignKey
ALTER TABLE "Driver" ADD CONSTRAINT "Driver_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
