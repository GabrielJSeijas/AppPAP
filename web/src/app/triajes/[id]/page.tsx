import { ClipboardCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function ResultadoTriajePage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Resultado del triaje"
        description="Aquí se mostrará el semáforo calculado, el resultado final, acciones recomendadas y opción de override con justificación."
        icon={<ClipboardCheck className="h-7 w-7" />}
      />
    </AppShell>
  );
}