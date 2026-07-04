import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const pacientesMock = [
  {
    id: "1",
    nombre: "*** (Anonimizado)",
    edad: 34,
    sexo: "FEMENINO",
    categoria: "ADULTO",
    status: "PAP",
    semaforo: "ROJO",
    motivoConsulta: "Ansiedad intensa posterior al terremoto",
  },
  {
    id: "2",
    nombre: "*** (Anonimizado)",
    edad: 15,
    sexo: "MASCULINO",
    categoria: "ADOLESCENTE",
    status: "SEGUIMIENTO",
    semaforo: "AMARILLO",
    motivoConsulta: "Menor no acompañado",
  },
  {
    id: "3",
    nombre: "*** (Anonimizado)",
    edad: 42,
    sexo: "FEMENINO",
    categoria: "ADULTO",
    status: "PSICOTERAPIA_BREVE",
    semaforo: "VERDE",
    motivoConsulta: "Insomnio y miedo a réplicas",
  },
];

function getSemaforoClass(semaforo: string) {
  if (semaforo === "ROJO") {
    return "bg-red-50 text-red-700 ring-red-200";
  }

  if (semaforo === "AMARILLO") {
    return "bg-yellow-50 text-yellow-700 ring-yellow-200";
  }

  return "bg-green-50 text-green-700 ring-green-200";
}

export default function PacientesPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Pacientes</h1>
            <p className="mt-1 text-sm text-gray-500">
              Lista de pacientes registrados en el campamento.
            </p>
          </div>

          <Link
            href="/pacientes/nuevo"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Nuevo paciente
          </Link>
        </header>

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nombre, motivo o sector..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <select className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50">
              <option value="">Todas las categorías</option>
              <option value="NINO">Niño</option>
              <option value="ADOLESCENTE">Adolescente</option>
              <option value="ADULTO">Adulto</option>
              <option value="PERSONAL">Personal</option>
            </select>

            <select className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50">
              <option value="">Todos los semáforos</option>
              <option value="VERDE">Verde</option>
              <option value="AMARILLO">Amarillo</option>
              <option value="ROJO">Rojo</option>
            </select>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Paciente</th>
                  <th className="px-5 py-4 font-semibold">Edad</th>
                  <th className="px-5 py-4 font-semibold">Sexo</th>
                  <th className="px-5 py-4 font-semibold">Categoría</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Semáforo</th>
                  <th className="px-5 py-4 font-semibold">Motivo</th>
                  <th className="px-5 py-4 text-right font-semibold">Acción</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {pacientesMock.map((paciente) => (
                  <tr key={paciente.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-900">
                      {paciente.nombre}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{paciente.edad}</td>
                    <td className="px-5 py-4 text-gray-600">{paciente.sexo}</td>
                    <td className="px-5 py-4 text-gray-600">
                      {paciente.categoria}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {paciente.status}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={[
                          "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                          getSemaforoClass(paciente.semaforo),
                        ].join(" ")}
                      >
                        {paciente.semaforo}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {paciente.motivoConsulta}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/pacientes/${paciente.id}`}
                        className="font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Ver ficha
                      </Link>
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