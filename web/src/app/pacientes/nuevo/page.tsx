import { AppShell } from "@/components/layout/AppShell";
import { PacienteForm } from "@/components/pacientes/PacienteForm";

export default function NuevoPacientePage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold text-gray-900">
            Crear paciente
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Completa la historia del caso antes de aplicar el cuestionario de
            triaje.
          </p>
        </header>

        <PacienteForm />
      </div>
    </AppShell>
  );
}