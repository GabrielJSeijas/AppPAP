"use client";

import { MapPin } from 'lucide-react';

interface CampamentoSelectorProps {
  campamentos: Array<{ id: string; nombre: string }>;
  selectedId: string;
  onChange: (id: string) => void;
}

export default function CampamentoSelector({ 
  campamentos, 
  selectedId, 
  onChange 
}: CampamentoSelectorProps) {
  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Campamento / Refugio
      </label>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <select
          value={selectedId}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
        >
          {campamentos.map((camp) => (
            <option key={camp.id} value={camp.id}>
              {camp.nombre}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}