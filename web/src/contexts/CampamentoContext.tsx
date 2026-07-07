"use client";

import { createContext, useContext, useState, ReactNode } from 'react';

interface Campamento {
  id: string;
  nombre: string;
}

interface CampamentoContextType {
  campamentoActual: Campamento;
  setCampamentoActual: (campamento: Campamento) => void;
}

const campamentosDisponibles: Campamento[] = [
  { id: "camp-1", nombre: "Refugio San José" },
  { id: "camp-2", nombre: "Refugio La Esperanza" },
  { id: "camp-3", nombre: "Refugio El Paraíso" },
];

const CampamentoContext = createContext<CampamentoContextType | undefined>(undefined);

export function CampamentoProvider({ children }: { children: ReactNode }) {
  const [campamentoActual, setCampamentoActual] = useState<Campamento>(
    campamentosDisponibles[0] // Por defecto, el primer campamento
  );

  return (
    <CampamentoContext.Provider value={{ campamentoActual, setCampamentoActual }}>
      {children}
    </CampamentoContext.Provider>
  );
}

export function useCampamento() {
  const context = useContext(CampamentoContext);
  if (context === undefined) {
    throw new Error('useCampamento debe usarse dentro de CampamentoProvider');
  }
  return context;
}

// Exportar la lista de campamentos para usar en el selector
export const campamentos = campamentosDisponibles;