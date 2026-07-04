import { FileText } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function TriajesPage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Triajes"
        description="Aquí se podrá consultar el historial general de cuestionarios aplicados y acceder al resultado de cada triaje."
        icon={<FileText className="h-7 w-7" />}
      />
    </AppShell>
  );
}