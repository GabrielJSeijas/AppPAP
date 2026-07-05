import { scoreAdultos } from './adultos-scoring';
import type { RespuestasAdultos } from './types';

function respuestas(
  overrides: {
    animoAnsiedad?: Partial<RespuestasAdultos['animoAnsiedad']>;
    trauma?: Partial<RespuestasAdultos['trauma']>;
    riesgoSuicida?: Partial<RespuestasAdultos['riesgoSuicida']>;
    funcionamiento?: Partial<RespuestasAdultos['funcionamiento']>;
    termometro?: number;
  } = {},
): RespuestasAdultos {
  return {
    chequeoSeguridad: {
      lugarSeguro: true,
      heridoOTratamiento: false,
      familiaresFallecidos: false,
      personasACargo: false,
    },
    animoAnsiedad: { i1: 0, i2: 0, i3: 0, i4: 0, ...overrides.animoAnsiedad },
    trauma: { i5: false, i6: false, i7: false, ...overrides.trauma },
    riesgoSuicida: {
      i8: false,
      i9: false,
      plan: false,
      intencion: false,
      preparacion: false,
      ...overrides.riesgoSuicida,
    },
    funcionamiento: { i10: 0, ...overrides.funcionamiento },
    termometro: overrides.termometro ?? 0,
  };
}

describe('scoreAdultos', () => {
  it('da VERDE cuando todo está por debajo de los cortes', () => {
    expect(scoreAdultos(respuestas()).resultado).toBe('VERDE');
  });

  it('da ROJO con ideación suicida activa (i9)', () => {
    const resultado = scoreAdultos(respuestas({ riesgoSuicida: { i9: true } }));
    expect(resultado.resultado).toBe('ROJO');
  });

  it('da ROJO si hay plan, intención o preparación aunque i9 sea falso', () => {
    const resultado = scoreAdultos(
      respuestas({ riesgoSuicida: { i9: false, plan: true } }),
    );
    expect(resultado.resultado).toBe('ROJO');
  });

  it('el riesgo suicida manda sobre todo lo demás (scores bajos)', () => {
    const resultado = scoreAdultos(
      respuestas({
        animoAnsiedad: { i1: 0, i2: 0, i3: 0, i4: 0 },
        riesgoSuicida: { intencion: true },
      }),
    );
    expect(resultado.resultado).toBe('ROJO');
  });

  it('da ROJO por malestar severo (depresión 5-6) con interferencia grave', () => {
    const resultado = scoreAdultos(
      respuestas({
        animoAnsiedad: { i1: 3, i2: 2, i3: 0, i4: 0 },
        funcionamiento: { i10: 3 },
      }),
    );
    expect(resultado.resultado).toBe('ROJO');
  });

  it('NO da ROJO por malestar severo si la interferencia no es grave', () => {
    const resultado = scoreAdultos(
      respuestas({
        animoAnsiedad: { i1: 3, i2: 2, i3: 0, i4: 0 },
        funcionamiento: { i10: 2 },
      }),
    );
    expect(resultado.resultado).toBe('AMARILLO');
  });

  it('da AMARILLO por ideación pasiva (i8 sí, i9 no)', () => {
    const resultado = scoreAdultos(respuestas({ riesgoSuicida: { i8: true } }));
    expect(resultado.resultado).toBe('AMARILLO');
  });

  it('da AMARILLO por dominio positivo (ansiedad >= 3)', () => {
    const resultado = scoreAdultos(
      respuestas({ animoAnsiedad: { i1: 0, i2: 0, i3: 2, i4: 1 } }),
    );
    expect(resultado.resultado).toBe('AMARILLO');
  });

  it('da AMARILLO por trauma >= 2 síes', () => {
    const resultado = scoreAdultos(
      respuestas({ trauma: { i5: true, i6: true, i7: false } }),
    );
    expect(resultado.resultado).toBe('AMARILLO');
  });

  it('da AMARILLO por termómetro >= 5', () => {
    const resultado = scoreAdultos(respuestas({ termometro: 6 }));
    expect(resultado.resultado).toBe('AMARILLO');
  });

  it('calcula los puntajes agregados correctamente', () => {
    const resultado = scoreAdultos(
      respuestas({
        animoAnsiedad: { i1: 2, i2: 3, i3: 1, i4: 2 },
        trauma: { i5: true, i6: true, i7: false },
        funcionamiento: { i10: 2 },
        termometro: 6,
      }),
    );
    expect(resultado.scoreDepresion).toBe(5);
    expect(resultado.scoreAnsiedad).toBe(3);
    expect(resultado.scoreTrauma).toBe(2);
    expect(resultado.interferencia).toBe(2);
    expect(resultado.termometro).toBe(6);
  });
});
