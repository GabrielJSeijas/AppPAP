import { AppShell } from "@/components/layout/AppShell";
import { PacientesClient } from "@/components/pacientes/PacientesClient";

export default function PacientesPage() {
  return (
    <AppShell>
      <PacientesClient />
    </AppShell>
  );
}