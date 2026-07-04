import { UserPlus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function NuevoPacientePage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Crear paciente"
        description="Aquí irá el formulario único de historia del caso para registrar un nuevo paciente/refugiado."
        icon={<UserPlus className="h-7 w-7" />}
      />
    </AppShell>
  );
}