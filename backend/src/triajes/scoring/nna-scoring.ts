import type { RespuestasNna, ScoringResult } from './types';

// Reglas de semáforo — Cuestionario B (NNA).
// C3 (cuidador reporta riesgo) y N7 (autorreporte) son equivalentes a la
// ideación activa de adultos: mandan sobre cualquier otro puntaje.
export function scoreNna(respuestas: RespuestasNna): ScoringResult {
  const { n1, n2, n3, n4, n5, n6, n7 } = respuestas.autorreporte;
  const { c1, c2, c3 } = respuestas.cuidador;

  const nullScores = {
    scoreDepresion: null,
    scoreAnsiedad: null,
    scoreTrauma: null,
    interferencia: null,
    termometro: null,
  };

  const riesgoActivo =
    c3 || n7 || respuestas.menorNoAcompanado || respuestas.cuidadorEnRojo;

  if (riesgoActivo) {
    return { ...nullScores, resultado: 'ROJO' };
  }

  const muchasVecesCount = [n1, n2, n3, n4, n5, n6].filter(
    (valor) => valor === 2,
  ).length;
  const preocupacionCuidador = c1 || c2;

  if (muchasVecesCount >= 2 || preocupacionCuidador) {
    return { ...nullScores, resultado: 'AMARILLO' };
  }

  return { ...nullScores, resultado: 'VERDE' };
}
