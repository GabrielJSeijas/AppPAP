import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { AdultosForm } from "@/components/triaje/AdultosForm";
import { mockPacientes } from "@/lib/mockData";

type TriajeAdultosPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TriajeAdultosPage({
  params,
}: TriajeAdultosPageProps) {
  const { id } = await params;

  const paciente = mockPacientes.find((item) => item.id === id);

  if (!paciente) {
    notFound();
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl">
        <AdultosForm paciente={paciente} />
      </div>
    </AppShell>
  );
}