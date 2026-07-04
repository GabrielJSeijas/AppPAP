import { AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function AlertasPage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Bandeja de alertas"
        description="Aquí se mostrarán los casos ROJOS pendientes de atención, con opción para marcar alertas como atendidas."
        icon={<AlertTriangle className="h-7 w-7" />}
      />
    </AppShell>
  );
}