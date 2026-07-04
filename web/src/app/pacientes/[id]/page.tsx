import { UserRound } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function PacienteDetallePage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Ficha del paciente"
        description="Aquí se mostrarán los datos del paciente, su último semáforo, historial de triajes y accesos para aplicar cuestionarios."
        icon={<UserRound className="h-7 w-7" />}
      />
    </AppShell>
  );
}