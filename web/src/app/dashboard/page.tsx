"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Users, AlertTriangle, Activity, ShieldCheck } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { getDashboard, type DashboardResponse } from "@/services/dashboard";

const COLORS_PIE = ["#ec4899", "#3b82f6"];

const COLORS_LINE = {
  ninos: "#10b981",
  adolescentes: "#f59e0b",
  adultos: "#6366f1",
  personal: "#6b7280",
};

type AtencionDiaria = {
  fecha: string;
  ninos: number;
  adolescentes: number;
  adultos: number;
  personal: number;
};

type DashboardAlerta = {
  id: string | number;
  paciente: string;
  edad: number;
  categoria: string;
  riesgo: string;
  psicologo: string;
  fecha: string;
};

type DashboardViewData = {
  campamento: string;
  totalPacientes: number;
  atendidosHoy: {
    ninos: number;
    adolescentes: number;
    adultos: number;
    personal: number;
  };
  psicologosActivos: number;
  semaforo: {
    VERDE: number;
    AMARILLO: number;
    ROJO: number;
  };
  sintomasFrecuentes: Array<{
    sintoma: string;
    count: number;
  }>;
  distribucionSexo: Array<{
    name: string;
    value: number;
  }>;
  atencionesDiarias: AtencionDiaria[];
  alertas: DashboardAlerta[];
};

const EMPTY_DASHBOARD_DATA: DashboardViewData = {
  campamento: "Refugio San José",
  totalPacientes: 0,
  atendidosHoy: {
    ninos: 0,
    adolescentes: 0,
    adultos: 0,
    personal: 0,
  },
  psicologosActivos: 0,
  semaforo: {
    VERDE: 0,
    AMARILLO: 0,
    ROJO: 0,
  },
  sintomasFrecuentes: [],
  distribucionSexo: [],
  atencionesDiarias: [],
  alertas: [],
};

function asNumber(value: unknown, fallback = 0) {
  const parsed = Number(value);

  if (Number.isFinite(parsed)) {
    return parsed;
  }

  return fallback;
}

function normalizeSintomasFrecuentes(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((item) => ({
      sintoma: String(item.sintoma ?? item.name ?? "NA"),
      count: asNumber(item.count ?? item.value),
    }));
  }

  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).map(
      ([key, item]) => ({
        sintoma: key,
        count: asNumber(item),
      })
    );
  }

  return [];
}

function normalizeDistribucionSexo(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((item) => ({
      name: String(item.name ?? item.sexo ?? "NA"),
      value: asNumber(item.value ?? item.count),
    }));
  }

  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).map(
      ([key, item]) => ({
        name: key,
        value: asNumber(item),
      })
    );
  }

  return [];
}

function normalizeAtencionesDiarias(value: unknown): AtencionDiaria[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => ({
    fecha: String(item.fecha ?? ""),
    ninos: asNumber(item.ninos),
    adolescentes: asNumber(item.adolescentes),
    adultos: asNumber(item.adultos),
    personal: asNumber(item.personal),
  }));
}

function normalizeDashboardAlertas(value: unknown): DashboardAlerta[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => ({
    id: item.id ?? crypto.randomUUID(),
    paciente: String(item.paciente ?? item.pacienteNombre ?? "Paciente no disponible"),
    edad: asNumber(item.edad),
    categoria: String(item.categoria ?? "Sin categoría"),
    riesgo: String(item.riesgo ?? item.motivo ?? "Riesgo no especificado"),
    psicologo: String(item.psicologo ?? item.psicologoNombre ?? "No asignado"),
    fecha: String(item.fecha ?? item.createdAt ?? ""),
  }));
}

function buildDashboardData(raw?: DashboardResponse): DashboardViewData {
  return {
    campamento: raw?.campamento ?? EMPTY_DASHBOARD_DATA.campamento,
    totalPacientes: asNumber(raw?.totalPacientes),
    atendidosHoy: {
      ninos: asNumber(raw?.atendidosHoy?.ninos),
      adolescentes: asNumber(raw?.atendidosHoy?.adolescentes),
      adultos: asNumber(raw?.atendidosHoy?.adultos),
      personal: asNumber(raw?.atendidosHoy?.personal),
    },
    psicologosActivos: asNumber(raw?.psicologosActivos),
    semaforo: {
      VERDE: asNumber(raw?.semaforo?.VERDE),
      AMARILLO: asNumber(raw?.semaforo?.AMARILLO),
      ROJO: asNumber(raw?.semaforo?.ROJO),
    },
    sintomasFrecuentes: normalizeSintomasFrecuentes(raw?.sintomasFrecuentes),
    distribucionSexo: normalizeDistribucionSexo(raw?.distribucionSexo),
    atencionesDiarias: normalizeAtencionesDiarias(raw?.atencionesDiarias),
    alertas: normalizeDashboardAlertas(raw?.alertas),
  };
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardViewData>(EMPTY_DASHBOARD_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      setError("");

      try {
        const dashboard = await getDashboard();

        if (!isMounted) return;

        setData(buildDashboardData(dashboard));
      } catch (error) {
        console.error("Error cargando dashboard:", error);

        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "No se pudo cargar el dashboard.";

        setError(message);
        setData(EMPTY_DASHBOARD_DATA);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const atendidosHoyTotal =
    data.atendidosHoy.ninos +
    data.atendidosHoy.adolescentes +
    data.atendidosHoy.adultos +
    data.atendidosHoy.personal;

  return (
    <AppShell>
      <div>
        <header className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Dashboard del Campamento
            </h1>
            <p className="mt-1 text-gray-500">
              {data.campamento} - Vista de Supervisión
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm text-gray-600 shadow-sm md:mt-0">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500"></span>
            {isLoading
              ? "Cargando datos..."
              : error
                ? "Dashboard no disponible"
                : "Sistema activo"}
          </div>
        </header>

        {error ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        ) : null}

        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Total Pacientes"
            value={data.totalPacientes}
            icon={<Users className="h-6 w-6 text-blue-500" />}
            color="bg-blue-50"
          />

          <KPICard
            title="Atendidos Hoy"
            value={atendidosHoyTotal}
            icon={<Activity className="h-6 w-6 text-green-500" />}
            color="bg-green-50"
          />

          <KPICard
            title="Psicólogos Activos"
            value={data.psicologosActivos}
            icon={<ShieldCheck className="h-6 w-6 text-purple-500" />}
            color="bg-purple-50"
          />

          <KPICard
            title="Casos en Rojo"
            value={data.semaforo.ROJO}
            icon={<AlertTriangle className="h-6 w-6 text-red-500" />}
            color="bg-red-50"
            isAlert
          />
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="mb-4 text-xl font-semibold text-gray-700">
              Síntomas más frecuentes
            </h2>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.sintomasFrecuentes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="sintoma" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold text-gray-700">
              Distribución por Sexo
            </h2>

            <div className="flex h-64 items-center justify-center">
              {data.distribucionSexo.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No hay datos de distribución por sexo.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.distribucionSexo}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {data.distribucionSexo.map((item, index) => (
                        <Cell
                          key={`cell-${item.name}-${index}`}
                          fill={COLORS_PIE[index % COLORS_PIE.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className="mb-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-700">
            Atenciones diarias Últimos 7 días
          </h2>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.atencionesDiarias}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="fecha" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="adultos"
                  stroke={COLORS_LINE.adultos}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="adolescentes"
                  stroke={COLORS_LINE.adolescentes}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="ninos"
                  stroke={COLORS_LINE.ninos}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="personal"
                  stroke={COLORS_LINE.personal}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-red-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-2">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Bandeja de Alertas Triaje ROJO
              </h2>
              <p className="text-sm text-gray-500">
                Casos que requieren atención prioritaria inmediata
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-200 text-sm text-gray-600">
                  <th className="px-4 py-3 font-medium">Paciente</th>
                  <th className="px-4 py-3 font-medium">Edad</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 font-medium">Riesgo Detectado</th>
                  <th className="px-4 py-3 font-medium">Psicólogo</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 text-center font-medium">Acción</th>
                </tr>
              </thead>

              <tbody>
                {data.alertas.map((alerta) => (
                  <tr
                    key={String(alerta.id)}
                    className="border-b border-gray-100 transition-colors hover:bg-red-50/50"
                  >
                    <td className="px-4 py-4 font-medium text-gray-800">
                      {alerta.paciente}
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {alerta.edad}
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700">
                        {alerta.categoria}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm font-medium text-red-600">
                      {alerta.riesgo}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">
                      {alerta.psicologo}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-500">
                      {alerta.fecha}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Link
                        href="/alertas"
                        className="inline-flex rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-red-700"
                      >
                        Atender
                      </Link>
                    </td>
                  </tr>
                ))}

                {data.alertas.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-sm text-gray-500"
                    >
                      No hay alertas rojas pendientes.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function KPICard({
  title,
  value,
  icon,
  color,
  isAlert = false,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  isAlert?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-6 shadow-sm ${
        isAlert ? "border-red-200 bg-red-50" : "border-gray-100 bg-white"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className={`rounded-lg p-3 ${color}`}>{icon}</div>
      </div>

      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      <p
        className={`mt-1 text-3xl font-bold ${
          isAlert ? "text-red-600" : "text-gray-800"
        }`}
      >
        {value}
      </p>
    </div>
  );
}