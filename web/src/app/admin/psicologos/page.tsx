import { HeartPulse } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function PsicologosPage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Gestión de psicólogos"
        description="Aquí el administrador podrá registrar, consultar y editar los psicólogos voluntarios del campamento."
        icon={<HeartPulse className="h-7 w-7" />}
      />
    </AppShell>
  );
}