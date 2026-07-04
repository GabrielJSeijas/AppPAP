import { FileText } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function PruebasPacientePage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Pruebas proyectivas"
        description="Aquí se podrán subir y consultar archivos asociados al paciente, como PDFs o fotos de pruebas proyectivas."
        icon={<FileText className="h-7 w-7" />}
      />
    </AppShell>
  );
}