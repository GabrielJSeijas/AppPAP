import { User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaceholderPage } from "@/components/layout/PlaceholderPage";

export default function PerfilPage() {
  return (
    <AppShell>
      <PlaceholderPage
        title="Perfil del usuario"
        description="Aquí cada psicólogo podrá ver y editar sus datos básicos, credenciales profesionales y comisión de trabajo."
        icon={<User className="h-7 w-7" />}
      />
    </AppShell>
  );
}