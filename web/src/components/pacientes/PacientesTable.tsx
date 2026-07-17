import Link from "next/link";
import type { Paciente } from "@/types/pacientes";
import { SemaforoBadge } from "./SemaforoBadge";
import { getCurrentUserRole, canEditPaciente } from "@/services/permissions";

type PacienteConPsicologo = Paciente & { psicologoId?: string };

type PacientesTableProps = {
  pacientes: PacienteConPsicologo[];
};

export function PacientesTable({ pacientes }: PacientesTableProps) {
  const userRole = getCurrentUserRole();

  if (pacientes.length === 0) {
    return (
      <section className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">
          No se encontraron pacientes
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Prueba cambiando los filtros o registrando un nuevo paciente.
        </p>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Paciente</th>
              <th className="px-5 py-4 font-semibold">Edad</th>
              <th className="px-5 py-4 font-semibold">Sexo</th>
              <th className="px-5 py-4 font-semibold">Categoría</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Síntomas</th>
              <th className="px-5 py-4 font-semibold">Semáforo</th>
              <th className="px-5 py-4 font-semibold">Motivo</th>
              <th className="px-5 py-4 text-right font-semibold">Acción</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {pacientes.map((paciente) => {
              // Verificamos si el usuario tiene permiso para editar este paciente específico
              const canEdit = canEditPaciente(userRole, paciente.psicologoId);

              return (
                <tr key={String(paciente.id)} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="font-medium text-gray-900">
                      {paciente.nombre}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {paciente.sectorVivienda}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-gray-600">{paciente.edad}</td>
                  <td className="px-5 py-4 text-gray-600">{paciente.sexo}</td>

                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                      {paciente.categoria}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-600">{paciente.status}</td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {paciente.sintomas.map((sintoma) => (
                        <span
                          key={sintoma}
                          className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700"
                        >
                          {sintoma}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <SemaforoBadge semaforo={paciente.semaforo} />
                  </td>

                  <td className="max-w-xs px-5 py-4 text-gray-600">
                    <p className="line-clamp-2">{paciente.motivoConsulta}</p>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {canEdit && (
                        <Link
                          href={`/pacientes/${paciente.id}/editar`}
                          className="font-semibold text-green-600 hover:text-green-700"
                        >
                          Editar
                        </Link>
                      )}
                      <Link
                        href={`/pacientes/${paciente.id}`}
                        className="font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Ver ficha
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}