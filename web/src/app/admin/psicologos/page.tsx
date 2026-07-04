import { ShieldAlert, UserCheck, UserX, UsersRound } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { mockPsicologos } from "@/lib/mockData";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getEstadoClass(estado: string) {
  if (estado === "ACTIVO") {
    return "bg-green-100 text-green-700";
  }

  return "bg-gray-100 text-gray-600";
}

function getRolClass(rol: string) {
  if (rol === "ADMIN") {
    return "bg-purple-100 text-purple-700";
  }

  if (rol === "COORDINADOR") {
    return "bg-blue-100 text-blue-700";
  }

  return "bg-gray-100 text-gray-700";
}

export default function PsicologosPage() {
  const psicologos = [...mockPsicologos].sort(
    (a, b) => b.casosRojos - a.casosRojos
  );

  const activos = psicologos.filter(
    (psicologo) => psicologo.estado === "ACTIVO"
  ).length;

  const inactivos = psicologos.filter(
    (psicologo) => psicologo.estado === "INACTIVO"
  ).length;

  const casosRojos = psicologos.reduce(
    (total, psicologo) => total + psicologo.casosRojos,
    0
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UsersRound className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Psicólogos
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Administración del equipo clínico y carga de casos.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Nuevo psicólogo
          </button>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-green-700">
                  Activos
                </p>
                <p className="mt-2 text-3xl font-bold text-green-900">
                  {activos}
                </p>
              </div>

              <UserCheck className="h-6 w-6 text-green-700" />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Inactivos
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {inactivos}
                </p>
              </div>

              <UserX className="h-6 w-6 text-gray-500" />
            </div>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-red-700">
                  Casos rojos asignados
                </p>
                <p className="mt-2 text-3xl font-bold text-red-900">
                  {casosRojos}
                </p>
              </div>

              <ShieldAlert className="h-6 w-6 text-red-700" />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Equipo clínico
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Vista administrativa de psicólogos, roles y carga asignada.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Nombre</th>
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-6 py-4 font-semibold">Rol</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 font-semibold">Casos</th>
                  <th className="px-6 py-4 font-semibold">Rojos</th>
                  <th className="px-6 py-4 font-semibold">Último acceso</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Acción
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {psicologos.map((psicologo) => (
                  <tr key={psicologo.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">
                        {psicologo.nombre}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        ID: {psicologo.id}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-gray-700">
                      {psicologo.email}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={[
                          "rounded-full px-2.5 py-1 text-xs font-bold",
                          getRolClass(psicologo.rol),
                        ].join(" ")}
                      >
                        {psicologo.rol}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={[
                          "rounded-full px-2.5 py-1 text-xs font-bold",
                          getEstadoClass(psicologo.estado),
                        ].join(" ")}
                      >
                        {psicologo.estado}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-900">
                      {psicologo.casosAsignados}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={
                          psicologo.casosRojos > 0
                            ? "font-bold text-red-700"
                            : "font-semibold text-gray-500"
                        }
                      >
                        {psicologo.casosRojos}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-700">
                      {formatDate(psicologo.ultimoAcceso)}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        className="font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}