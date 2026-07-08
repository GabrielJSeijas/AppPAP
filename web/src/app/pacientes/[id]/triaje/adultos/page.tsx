import { AppShell } from "@/components/layout/AppShell";
import { TriajePacienteLoader } from "@/components/triaje/TriajePacienteLoader";

type TriajeAdultosPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TriajeAdultosPage({
  params,
}: TriajeAdultosPageProps) {
  const { id } = await params;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl">
        <TriajePacienteLoader pacienteId={id} tipo="ADULTOS" />
      </div>
    </AppShell>
  );
}