import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PacienteDetail } from "@/components/pacientes/PacienteDetail";
import { mockPacientes, mockTriajes } from "@/lib/mockData";

type PacienteDetallePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PacienteDetallePage({
  params,
}: PacienteDetallePageProps) {
  const { id } = await params;

  const paciente = mockPacientes.find((item) => item.id === id);

  if (!paciente) {
    notFound();
  }

  const triajes = mockTriajes
    .filter((triaje) => triaje.pacienteId === id)
    .sort(
      (a, b) =>
        new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    );

  return (
    <AppShell>
      <PacienteDetail paciente={paciente} triajes={triajes} />
    </AppShell>
  );
}