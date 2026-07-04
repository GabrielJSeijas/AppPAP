import { ClipboardList } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function TriajeNnaPage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Cuestionario de triaje B — NNA"
        description="Aquí se construirá el formulario de triaje para niños, niñas y adolescentes, con observación del cuidador y autorreporte del NNA."
        icon={<ClipboardList className="h-7 w-7" />}
      />
    </AppShell>
  );
}