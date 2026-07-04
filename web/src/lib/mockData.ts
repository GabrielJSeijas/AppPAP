// web/src/lib/mockData.ts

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