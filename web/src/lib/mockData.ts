// web/src/lib/mockData.ts
import type { Paciente } from "@/types/pacientes";
import type { TriajeResumen } from "@/types/triajes";
export const mockDashboardData = {
  campamento: "Refugio San José",
  psicologosActivos: 8,
  atendidosHoy: { ninos: 4, adolescentes: 2, adultos: 11, personal: 1 },
  totalPacientes: 156,
  distribucionEdades: [
    { rango: "0-10", count: 30 },
    { rango: "11-17", count: 25 },
    { rango: "18-40", count: 80 },
    { rango: "41+", count: 21 },
  ],
  distribucionSexo: [
    { name: "FEMENINO", value: 90 },
    { name: "MASCULINO", value: 66 },
  ],
  motivosConsulta: [
    { motivo: "Ansiedad", count: 45 },
    { motivo: "Duelo", count: 30 },
    { motivo: "Insomnio", count: 20 },
  ],
  sintomasFrecuentes: [
    { sintoma: "ANSIEDAD", count: 70 },
    { sintoma: "DEPRESION", count: 40 },
    { sintoma: "TRAUMA", count: 25 },
  ],
  riesgoSuicida: { adultos: 5, nna: 2 },
  semaforo: { VERDE: 100, AMARILLO: 45, ROJO: 11 },
};

// Nuevos datos para el gráfico de línea (Atenciones diarias)
export const mockAtencionesDiarias = [
  { fecha: "Lun", ninos: 4, adolescentes: 2, adultos: 11, personal: 1 },
  { fecha: "Mar", ninos: 6, adolescentes: 3, adultos: 9, personal: 0 },
  { fecha: "Mie", ninos: 2, adolescentes: 5, adultos: 12, personal: 2 },
  { fecha: "Jue", ninos: 5, adolescentes: 1, adultos: 10, personal: 1 },
  { fecha: "Vie", ninos: 8, adolescentes: 4, adultos: 15, personal: 0 },
  { fecha: "Sab", ninos: 3, adolescentes: 2, adultos: 8, personal: 1 },
  { fecha: "Dom", ninos: 1, adolescentes: 1, adultos: 5, personal: 0 },
];

// Nuevos datos para la tabla de alertas (Casos ROJOS)
export const mockAlertas = [
  { 
    id: 1, 
    paciente: "*** (Anonimizado)", 
    edad: 34, 
    categoria: "ADULTO", 
    riesgo: "Ideación activa con plan", 
    psicologo: "Lic. Pérez", 
    fecha: "2026-07-03" 
  },
  { 
    id: 2, 
    paciente: "*** (Anonimizado)", 
    edad: 15, 
    categoria: "ADOLESCENTE", 
    riesgo: "Menor no acompañado", 
    psicologo: "Lic. Gómez", 
    fecha: "2026-07-02" 
  },
  { 
    id: 3, 
    paciente: "*** (Anonimizado)", 
    edad: 42, 
    categoria: "ADULTO", 
    riesgo: "Trauma severo + interferencia grave", 
    psicologo: "Lic. Rodríguez", 
    fecha: "2026-07-01" 
  },
];

export const mockPacientes: Paciente[] = [
  {
    id: "1",
    nombre: "*** (Anonimizado)",
    edad: 34,
    sexo: "FEMENINO",
    sectorVivienda: "Sector Norte",
    categoria: "ADULTO",
    motivoConsulta: "Ansiedad intensa posterior al terremoto",
    status: "PAP",
    necesidades: "Requiere seguimiento por insomnio.",
    sintomas: ["ANSIEDAD", "TRAUMA"],
    riesgoSuicida: true,
    semaforo: "ROJO",
  },
  {
    id: "2",
    nombre: "*** (Anonimizado)",
    edad: 15,
    sexo: "MASCULINO",
    sectorVivienda: "Zona 3",
    categoria: "ADOLESCENTE",
    motivoConsulta: "Menor no acompañado",
    status: "SEGUIMIENTO",
    necesidades: "Ubicar cuidador o familiar responsable.",
    sintomas: ["TRAUMA"],
    riesgoSuicida: false,
    semaforo: "AMARILLO",
  },
  {
    id: "3",
    nombre: "*** (Anonimizado)",
    edad: 42,
    sexo: "FEMENINO",
    sectorVivienda: "Sector Sur",
    categoria: "ADULTO",
    motivoConsulta: "Insomnio y miedo a réplicas",
    status: "PSICOTERAPIA_BREVE",
    necesidades: "",
    sintomas: ["ANSIEDAD"],
    riesgoSuicida: false,
    semaforo: "VERDE",
  },
  {
    id: "4",
    nombre: "*** (Anonimizado)",
    edad: 8,
    sexo: "FEMENINO",
    sectorVivienda: "Refugio principal",
    categoria: "NINO",
    motivoConsulta: "Pesadillas y apego excesivo al cuidador",
    status: "PAP",
    necesidades: "Evaluación infantil priorizada.",
    sintomas: ["TRAUMA", "ANSIEDAD"],
    riesgoSuicida: false,
    semaforo: "AMARILLO",
  },
  {
    id: "5",
    nombre: "*** (Anonimizado)",
    edad: 29,
    sexo: "MASCULINO",
    sectorVivienda: "Personal voluntario",
    categoria: "PERSONAL",
    motivoConsulta: "Agotamiento emocional por atención continua",
    status: "SEGUIMIENTO",
    necesidades: "",
    sintomas: ["ANSIEDAD", "DEPRESION"],
    riesgoSuicida: false,
    semaforo: "AMARILLO",
  },
];

export const mockTriajes: TriajeResumen[] = [
  {
    id: "t-1",
    pacienteId: "1",
    tipo: "ADULTOS",
    resultadoCalculado: "ROJO",
    resultadoFinal: "ROJO",
    fecha: "2026-07-03T10:30:00.000Z",
    evaluador: "Lic. Pérez",
    derivadoA: "Evaluación profesional inmediata",
  },
  {
    id: "t-2",
    pacienteId: "2",
    tipo: "NNA",
    resultadoCalculado: "AMARILLO",
    resultadoFinal: "AMARILLO",
    fecha: "2026-07-02T15:10:00.000Z",
    evaluador: "Lic. Gómez",
    derivadoA: "Seguimiento infantil priorizado",
  },
  {
    id: "t-3",
    pacienteId: "3",
    tipo: "ADULTOS",
    resultadoCalculado: "VERDE",
    resultadoFinal: "VERDE",
    fecha: "2026-07-01T09:00:00.000Z",
    evaluador: "Lic. Rodríguez",
    derivadoA: "PAP universal",
  },
  {
    id: "t-4",
    pacienteId: "4",
    tipo: "NNA",
    resultadoCalculado: "AMARILLO",
    resultadoFinal: "AMARILLO",
    fecha: "2026-07-03T12:45:00.000Z",
    evaluador: "Lic. Vargas",
    derivadoA: "Guía al cuidador",
  },
];