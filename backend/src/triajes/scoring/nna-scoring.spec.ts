import { scoreNna } from './nna-scoring';
import type { RespuestasNna } from './types';

function respuestas(
  overrides: {
    cuidador?: Partial<RespuestasNna['cuidador']>;
    autorreporte?: Partial<RespuestasNna['autorreporte']>;
    menorNoAcompanado?: boolean;
    cuidadorEnRojo?: boolean;
  } = {},
): RespuestasNna {
  return {
    cuidador: { c1: false, c2: false, c3: false, ...overrides.cuidador },
    autorreporte: {
      n1: 0,
      n2: 0,
      n3: 0,
      n4: 0,
      n5: 0,
      n6: 0,
      n7: false,
      ...overrides.autorreporte,
    },
    menorNoAcompanado: overrides.menorNoAcompanado ?? false,
    cuidadorEnRojo: overrides.cuidadorEnRojo ?? false,
  };
}

describe('scoreNna', () => {
  it('da VERDE cuando todo está por debajo de los cortes', () => {
    expect(scoreNna(respuestas()).resultado).toBe('VERDE');
  });

  it('da ROJO si el cuidador reporta riesgo (c3)', () => {
    const resultado = scoreNna(respuestas({ cuidador: { c3: true } }));
    expect(resultado.resultado).toBe('ROJO');
  });

  it('da ROJO si el autorreporte marca riesgo (n7)', () => {
    const resultado = scoreNna(respuestas({ autorreporte: { n7: true } }));
    expect(resultado.resultado).toBe('ROJO');
  });

  it('da ROJO si es menor no acompañado', () => {
    const resultado = scoreNna(respuestas({ menorNoAcompanado: true }));
    expect(resultado.resultado).toBe('ROJO');
  });

  it('da ROJO si el cuidador está en rojo', () => {
    const resultado = scoreNna(respuestas({ cuidadorEnRojo: true }));
    expect(resultado.resultado).toBe('ROJO');
  });

  it('da AMARILLO con 2 o más ítems en "muchas veces"', () => {
    const resultado = scoreNna(respuestas({ autorreporte: { n1: 2, n2: 2 } }));
    expect(resultado.resultado).toBe('AMARILLO');
  });

  it('NO da AMARILLO con solo 1 ítem en "muchas veces"', () => {
    const resultado = scoreNna(respuestas({ autorreporte: { n1: 2 } }));
    expect(resultado.resultado).toBe('VERDE');
  });

  it('da AMARILLO si el cuidador señala preocupación (c1 o c2)', () => {
    const resultado = scoreNna(respuestas({ cuidador: { c1: true } }));
    expect(resultado.resultado).toBe('AMARILLO');
  });
});
