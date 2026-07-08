import { AppShell } from "@/components/layout/AppShell";
import { EditarPsicologoClient } from "@/components/psicologos/EditarPsicologoClient";

type EditarPsicologoPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditarPsicologoPage({
  params,
}: EditarPsicologoPageProps) {
  const { id } = await params;

  return (
    <AppShell>
      <EditarPsicologoClient id={id} />
    </AppShell>
  );
}