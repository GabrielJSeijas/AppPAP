import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { NnaForm } from "@/components/triaje/NnaForm";
import { mockPacientes } from "@/lib/mockData";

type TriajeNnaPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TriajeNnaPage({ params }: TriajeNnaPageProps) {
  const { id } = await params;

  const paciente = mockPacientes.find((item) => item.id === id);

  if (!paciente) {
    notFound();
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl">
        <NnaForm paciente={paciente} />
      </div>
    </AppShell>
  );
}