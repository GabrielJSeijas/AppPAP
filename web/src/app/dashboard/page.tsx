"use client";

<<<<<<< Updated upstream
=======
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
>>>>>>> Stashed changes
import { Users, AlertTriangle, Activity, ShieldCheck } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell,
  LineChart, Line, Legend
} from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { useCampamento } from '@/contexts/CampamentoContext';

// Mock data por campamento
const mockDashboardData: Record<string, any> = {
  "camp-1": {
    campamento: "Refugio San José",
    psicologosActivos: 8,
    atendidosHoy: { ninos: 4, adolescentes: 2, adultos: 11, personal: 1 },
    totalPacientes: 156,
    distribucionSexo: [
      { name: "FEMENINO", value: 90 },
      { name: "MASCULINO", value: 66 },
    ],
    sintomasFrecuentes: [
      { sintoma: "ANSIEDAD", count: 70 },
      { sintoma: "DEPRESION", count: 40 },
      { sintoma: "TRAUMA", count: 25 },
    ],
    semaforo: { VERDE: 100, AMARILLO: 45, ROJO: 11 },
  },
  "camp-2": {
    campamento: "Refugio La Esperanza",
    psicologosActivos: 5,
    atendidosHoy: { ninos: 2, adolescentes: 1, adultos: 8, personal: 0 },
    totalPacientes: 89,
    distribucionSexo: [
      { name: "FEMENINO", value: 52 },
      { name: "MASCULINO", value: 37 },
    ],
    sintomasFrecuentes: [
      { sintoma: "ANSIEDAD", count: 45 },
      { sintoma: "TRAUMA", count: 30 },
      { sintoma: "DEPRESION", count: 20 },
    ],
    semaforo: { VERDE: 60, AMARILLO: 22, ROJO: 7 },
  },
  "camp-3": {
    campamento: "Refugio El Paraíso",
    psicologosActivos: 12,
    atendidosHoy: { ninos: 6, adolescentes: 4, adultos: 15, personal: 2 },
    totalPacientes: 234,
    distribucionSexo: [
      { name: "FEMENINO", value: 130 },
      { name: "MASCULINO", value: 104 },
    ],
    sintomasFrecuentes: [
      { sintoma: "DEPRESION", count: 95 },
      { sintoma: "ANSIEDAD", count: 80 },
      { sintoma: "TRAUMA", count: 60 },
    ],
    semaforo: { VERDE: 150, AMARILLO: 60, ROJO: 24 },
  },
};

const mockAtencionesDiarias = [
  { fecha: "Lun", ninos: 4, adolescentes: 2, adultos: 11, personal: 1 },
  { fecha: "Mar", ninos: 6, adolescentes: 3, adultos: 9, personal: 0 },
  { fecha: "Mie", ninos: 2, adolescentes: 5, adultos: 12, personal: 2 },
  { fecha: "Jue", ninos: 5, adolescentes: 1, adultos: 10, personal: 1 },
  { fecha: "Vie", ninos: 8, adolescentes: 4, adultos: 15, personal: 0 },
  { fecha: "Sab", ninos: 3, adolescentes: 2, adultos: 8, personal: 1 },
  { fecha: "Dom", ninos: 1, adolescentes: 1, adultos: 5, personal: 0 },
];

const COLORS_PIE = ['#ec4899', '#3b82f6'];
const COLORS_LINE = {
  ninos: '#10b981',
  adolescentes: '#f59e0b',
  adultos: '#6366f1',
  personal: '#6b7280'
};

// Componente principal (sin el hook)
export default function DashboardPage() {
  return (
<<<<<<< Updated upstream
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Encabezado */}
      <header className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard del Campamento</h1>
          <p className="text-gray-500 mt-1">{data.campamento} - Vista de Supervisión</p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-2 text-sm text-gray-600 bg-white px-4 py-2 rounded-lg shadow-sm border">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          Sistema activo
        </div>
      </header>

      {/* 1. Tarjetas de KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard title="Total Pacientes" value={data.totalPacientes} icon={<Users className="w-6 h-6 text-blue-500" />} color="bg-blue-50" />
        <KPICard title="Atendidos Hoy" value={data.atendidosHoy.ninos + data.atendidosHoy.adolescentes + data.atendidosHoy.adultos + data.atendidosHoy.personal} icon={<Activity className="w-6 h-6 text-green-500" />} color="bg-green-50" />
        <KPICard title="Psicólogos Activos" value={data.psicologosActivos} icon={<ShieldCheck className="w-6 h-6 text-purple-500" />} color="bg-purple-50" />
        <KPICard title="Casos en Rojo" value={data.semaforo.ROJO} icon={<AlertTriangle className="w-6 h-6 text-red-500" />} color="bg-red-50" isAlert />
      </div>

      {/* 2. Gráficos Superiores (Barras y Pastel) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Síntomas (Ocupa 2 columnas) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Síntomas más frecuentes</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sintomasFrecuentes}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="sintoma" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribución por Sexo (Ocupa 1 columna) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Distribución por Sexo</h2>
          <div className="h-64 flex items-center justify-center">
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
                  {data.distribucionSexo.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS_PIE[index % COLORS_PIE.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Gráfico de Línea (Atenciones Diarias) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Atenciones diarias (Últimos 7 días)</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockAtencionesDiarias}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="fecha" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
              <Legend />
              <Line type="monotone" dataKey="adultos" stroke={COLORS_LINE.adultos} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="adolescentes" stroke={COLORS_LINE.adolescentes} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="ninos" stroke={COLORS_LINE.ninos} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="personal" stroke={COLORS_LINE.personal} strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Tabla de Alertas (Casos ROJOS) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-red-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-red-100 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Bandeja de Alertas (Triaje ROJO)</h2>
            <p className="text-sm text-gray-500">Casos que requieren atención prioritaria inmediata</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-gray-600 text-sm">
                <th className="py-3 px-4 font-medium">Paciente</th>
                <th className="py-3 px-4 font-medium">Edad</th>
                <th className="py-3 px-4 font-medium">Categoría</th>
                <th className="py-3 px-4 font-medium">Riesgo Detectado</th>
                <th className="py-3 px-4 font-medium">Psicólogo</th>
                <th className="py-3 px-4 font-medium">Fecha</th>
                <th className="py-3 px-4 font-medium text-center">Acción</th>
              </tr>
            </thead>
            <tbody>
              {mockAlertas.map((alerta) => (
                <tr key={alerta.id} className="border-b border-gray-100 hover:bg-red-50/50 transition-colors">
                  <td className="py-4 px-4 font-medium text-gray-800">{alerta.paciente}</td>
                  <td className="py-4 px-4 text-gray-600">{alerta.edad}</td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700">
                      {alerta.categoria}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-red-600 font-medium text-sm">{alerta.riesgo}</td>
                  <td className="py-4 px-4 text-gray-600 text-sm">{alerta.psicologo}</td>
                  <td className="py-4 px-4 text-gray-500 text-sm">{alerta.fecha}</td>
                  <td className="py-4 px-4 text-center">
                    <button className="px-3 py-1 text-xs font-semibold text-white bg-red-600 rounded hover:bg-red-700 transition-colors">
                      Atender
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
=======
    <AppShell>
      <DashboardContent />
    </AppShell>
>>>>>>> Stashed changes
  );
}

// Componente interno que usa el hook (dentro del AppShell)
function DashboardContent() {
  const router = useRouter();
  const { campamentoActual } = useCampamento();
  
  // Verificar rol al cargar
  useEffect(() => {
    const cookies = document.cookie.split("; ");
    const roleCookie = cookies.find(c => c.startsWith("app_pap_mock_role="));
    
    if (roleCookie) {
      const role = roleCookie.split("=")[1];
      if (role === "PSICOLOGO") {
        router.push("/pacientes");
      }
    }
  }, [router]);
  
  const data = mockDashboardData[campamentoActual.id];

  return (
    <>
      {/* Encabezado */}
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          {data.campamento} • Vista de supervisión
        </p>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Pacientes" value={data.totalPacientes} icon={<Users className="w-5 h-5 text-blue-500" />} color="bg-blue-50" />
        <KPICard title="Atendidos Hoy" value={data.atendidosHoy.ninos + data.atendidosHoy.adolescentes + data.atendidosHoy.adultos + data.atendidosHoy.personal} icon={<Activity className="w-5 h-5 text-green-500" />} color="bg-green-50" />
        <KPICard title="Psicólogos Activos" value={data.psicologosActivos} icon={<ShieldCheck className="w-5 h-5 text-purple-500" />} color="bg-purple-50" />
        <KPICard title="Casos en Rojo" value={data.semaforo.ROJO} icon={<AlertTriangle className="w-5 h-5 text-red-500" />} color="bg-red-50" isAlert />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Síntomas más frecuentes</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sintomasFrecuentes}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="sintoma" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Distribución por Sexo</h2>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.distribucionSexo}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {data.distribucionSexo.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS_PIE[index % COLORS_PIE.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Línea de tiempo */}
      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Atenciones diarias (Últimos 7 días)</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockAtencionesDiarias}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="fecha" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px' }} />
              <Legend />
              <Line type="monotone" dataKey="adultos" name="Adultos" stroke={COLORS_LINE.adultos} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="adolescentes" name="Adolescentes" stroke={COLORS_LINE.adolescentes} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="ninos" name="Niños" stroke={COLORS_LINE.ninos} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="personal" name="Personal" stroke={COLORS_LINE.personal} strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}

function KPICard({ title, value, icon, color, isAlert = false }: { title: string; value: number; icon: React.ReactNode; color: string; isAlert?: boolean }) {
  return (
    <div className={`p-5 rounded-xl border ${isAlert ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2.5 rounded-lg ${color}`}>{icon}</div>
      </div>
      <h3 className="text-gray-500 text-xs font-medium uppercase tracking-wide">{title}</h3>
      <p className={`text-2xl font-bold mt-1 ${isAlert ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
    </div>
  );
}