-- CreateEnum
CREATE TYPE "Role" AS ENUM ('PSICOLOGO', 'SUPERVISOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "Sexo" AS ENUM ('FEMENINO', 'MASCULINO');

-- CreateEnum
CREATE TYPE "Categoria" AS ENUM ('NINO', 'ADOLESCENTE', 'ADULTO', 'PERSONAL');

-- CreateEnum
CREATE TYPE "StatusCaso" AS ENUM ('PAP', 'INTERVENCION_CRISIS', 'PSICOTERAPIA_BREVE', 'SEGUIMIENTO', 'REFERIDO');

-- CreateEnum
CREATE TYPE "Sintoma" AS ENUM ('DEPRESION', 'ANSIEDAD', 'TRAUMA', 'DOLOR_FISICO', 'NA');

-- CreateEnum
CREATE TYPE "TipoCuestionario" AS ENUM ('ADULTOS', 'NNA');

-- CreateEnum
CREATE TYPE "ResultadoTriaje" AS ENUM ('VERDE', 'AMARILLO', 'ROJO');

-- CreateEnum
CREATE TYPE "TipoArchivo" AS ENUM ('PDF', 'FOTO');

-- CreateTable
CREATE TABLE "Campamento" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "sector" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Campamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'PSICOLOGO',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Psicologo" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "numeroPsicologo" TEXT NOT NULL,
    "cedula" TEXT NOT NULL,
    "especializacion" TEXT NOT NULL,
    "comision" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "campamentoId" TEXT,
    "supervisorId" TEXT,

    CONSTRAINT "Psicologo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Paciente" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "edad" INTEGER NOT NULL,
    "sexo" "Sexo" NOT NULL,
    "sectorVivienda" TEXT NOT NULL,
    "categoria" "Categoria" NOT NULL,
    "motivoConsulta" TEXT NOT NULL,
    "status" "StatusCaso" NOT NULL,
    "necesidades" TEXT,
    "sintomas" "Sintoma"[],
    "riesgoSuicida" BOOLEAN NOT NULL DEFAULT false,
    "campamentoId" TEXT NOT NULL,
    "psicologoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Paciente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Triaje" (
    "id" TEXT NOT NULL,
    "tipo" "TipoCuestionario" NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "respuestas" JSONB NOT NULL,
    "scoreDepresion" INTEGER,
    "scoreAnsiedad" INTEGER,
    "scoreTrauma" INTEGER,
    "interferencia" INTEGER,
    "termometro" INTEGER,
    "resultadoCalculado" "ResultadoTriaje" NOT NULL,
    "resultadoFinal" "ResultadoTriaje" NOT NULL,
    "overrideManual" BOOLEAN NOT NULL DEFAULT false,
    "notasOverride" TEXT,
    "derivadoA" TEXT,
    "pacienteId" TEXT NOT NULL,
    "psicologoId" TEXT NOT NULL,

    CONSTRAINT "Triaje_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Alerta" (
    "id" TEXT NOT NULL,
    "triajeId" TEXT NOT NULL,
    "mensaje" TEXT NOT NULL,
    "emailEnviado" BOOLEAN NOT NULL DEFAULT false,
    "atendida" BOOLEAN NOT NULL DEFAULT false,
    "atendidaEn" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Alerta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PruebaProyectiva" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo" "TipoArchivo" NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "terapeutaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PruebaProyectiva_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accion" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidadId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Campamento_nombre_key" ON "Campamento"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Psicologo_numeroPsicologo_key" ON "Psicologo"("numeroPsicologo");

-- CreateIndex
CREATE UNIQUE INDEX "Psicologo_cedula_key" ON "Psicologo"("cedula");

-- CreateIndex
CREATE UNIQUE INDEX "Psicologo_userId_key" ON "Psicologo"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_entidad_entidadId_idx" ON "AuditLog"("entidad", "entidadId");

-- AddForeignKey
ALTER TABLE "Psicologo" ADD CONSTRAINT "Psicologo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Psicologo" ADD CONSTRAINT "Psicologo_campamentoId_fkey" FOREIGN KEY ("campamentoId") REFERENCES "Campamento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Psicologo" ADD CONSTRAINT "Psicologo_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Psicologo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paciente" ADD CONSTRAINT "Paciente_campamentoId_fkey" FOREIGN KEY ("campamentoId") REFERENCES "Campamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paciente" ADD CONSTRAINT "Paciente_psicologoId_fkey" FOREIGN KEY ("psicologoId") REFERENCES "Psicologo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Triaje" ADD CONSTRAINT "Triaje_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Triaje" ADD CONSTRAINT "Triaje_psicologoId_fkey" FOREIGN KEY ("psicologoId") REFERENCES "Psicologo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Alerta" ADD CONSTRAINT "Alerta_triajeId_fkey" FOREIGN KEY ("triajeId") REFERENCES "Triaje"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PruebaProyectiva" ADD CONSTRAINT "PruebaProyectiva_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PruebaProyectiva" ADD CONSTRAINT "PruebaProyectiva_terapeutaId_fkey" FOREIGN KEY ("terapeutaId") REFERENCES "Psicologo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
