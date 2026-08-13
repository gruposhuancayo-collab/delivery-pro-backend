-- CreateTable
CREATE TABLE "DireccionCliente" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "alias" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "referencia" TEXT,
    "distrito" TEXT NOT NULL,
    "ciudad" TEXT NOT NULL,
    "latitud" DOUBLE PRECISION,
    "longitud" DOUBLE PRECISION,
    "principal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DireccionCliente_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DireccionCliente_clienteId_idx" ON "DireccionCliente"("clienteId");

-- AddForeignKey
ALTER TABLE "DireccionCliente" ADD CONSTRAINT "DireccionCliente_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
