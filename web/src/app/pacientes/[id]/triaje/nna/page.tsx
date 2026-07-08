import { AppShell } from "@/components/layout/AppShell";
import { TriajePacienteLoader } from "@/components/triaje/TriajePacienteLoader";

type TriajeNnaPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TriajeNnaPage({ params }: TriajeNnaPageProps) {
  const { id } = await params;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl">
        <TriajePacienteLoader pacienteId={id} tipo="NNA" />
      </div>
    </AppShell>
  );
}