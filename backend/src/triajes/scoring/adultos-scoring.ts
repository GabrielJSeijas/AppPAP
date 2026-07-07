import type { RespuestasAdultos, ScoringResult } from './types';

// Reglas de semáforo — Cuestionario A (Adultos).
// El riesgo suicida (ideación activa, plan, intención o preparación) manda
// sobre cualquier otro puntaje: si está presente, el resultado es ROJO.
export function scoreAdultos(respuestas: RespuestasAdultos): ScoringResult {
  const scoreDepresion =
    respuestas.animoAnsiedad.i1 + respuestas.animoAnsiedad.i2;
  const scoreAnsiedad =
    respuestas.animoAnsiedad.i3 + respuestas.animoAnsiedad.i4;
  const scoreTrauma = [
    respuestas.trauma.i5,
    respuestas.trauma.i6,
    respuestas.trauma.i7,
  ].filter(Boolean).length;
  const interferencia = respuestas.funcionamiento.i10;
  const termometro = respuestas.termometro;

  const { i8, i9, plan, intencion, preparacion } = respuestas.riesgoSuicida;

  const scores = {
    scoreDepresion,
    scoreAnsiedad,
    scoreTrauma,
    interferencia,
    termometro,
  };

  const ideacionActiva = i9 || plan || intencion || preparacion;
  const malestarSevero =
    (scoreDepresion >= 5 || scoreAnsiedad >= 5 || scoreTrauma === 3) &&
    interferencia === 3;

  if (ideacionActiva || malestarSevero) {
    return { ...scores, resultado: 'ROJO' };
  }

  const ideacionPasiva = i8 && !i9;
  const dominioPositivo =
    scoreDepresion >= 3 || scoreAnsiedad >= 3 || scoreTrauma >= 2;
  const interferenciaModerada = interferencia === 2;
  const termometroAlto = termometro >= 5;

  if (
    ideacionPasiva ||
    dominioPositivo ||
    interferenciaModerada ||
    termometroAlto
  ) {
    return { ...scores, resultado: 'AMARILLO' };
  }

  return { ...scores, resultado: 'VERDE' };
}
