export interface ChequeoSeguridad {
  lugarSeguro: boolean;
  heridoOTratamiento: boolean;
  familiaresFallecidos: boolean;
  personasACargo: boolean;
}

export interface AnimoAnsiedad {
  i1: number;
  i2: number;
  i3: number;
  i4: number;
}

export interface Trauma {
  i5: boolean;
  i6: boolean;
  i7: boolean;
}

export interface RiesgoSuicidaAdultos {
  i8: boolean;
  i9: boolean;
  plan: boolean;
  intencion: boolean;
  preparacion: boolean;
}

export interface Funcionamiento {
  i10: number;
}

export interface RespuestasAdultos {
  chequeoSeguridad: ChequeoSeguridad;
  animoAnsiedad: AnimoAnsiedad;
  trauma: Trauma;
  riesgoSuicida: RiesgoSuicidaAdultos;
  funcionamiento: Funcionamiento;
  termometro: number;
  derivadoA?: string;
}

export interface Cuidador {
  c1: boolean;
  c2: boolean;
  c3: boolean;
}

export interface AutorreporteNna {
  n1: number;
  n2: number;
  n3: number;
  n4: number;
  n5: number;
  n6: number;
  n7: boolean;
}

export interface RespuestasNna {
  cuidador: Cuidador;
  autorreporte: AutorreporteNna;
  menorNoAcompanado: boolean;
  cuidadorEnRojo: boolean;
  derivadoA?: string;
}

export interface ScoringResult {
  scoreDepresion: number | null;
  scoreAnsiedad: number | null;
  scoreTrauma: number | null;
  interferencia: number | null;
  termometro: number | null;
  resultado: 'VERDE' | 'AMARILLO' | 'ROJO';
}

function isBooleanRecord(value: unknown, keys: string[]): boolean {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return keys.every((key) => typeof record[key] === 'boolean');
}

function isNumberRecord(value: unknown, keys: string[]): boolean {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return keys.every((key) => typeof record[key] === 'number');
}

export function isRespuestasAdultos(
  value: unknown,
): value is RespuestasAdultos {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  return (
    isBooleanRecord(v.chequeoSeguridad, [
      'lugarSeguro',
      'heridoOTratamiento',
      'familiaresFallecidos',
      'personasACargo',
    ]) &&
    isNumberRecord(v.animoAnsiedad, ['i1', 'i2', 'i3', 'i4']) &&
    isBooleanRecord(v.trauma, ['i5', 'i6', 'i7']) &&
    isBooleanRecord(v.riesgoSuicida, [
      'i8',
      'i9',
      'plan',
      'intencion',
      'preparacion',
    ]) &&
    isNumberRecord(v.funcionamiento, ['i10']) &&
    typeof v.termometro === 'number'
  );
}

export function isRespuestasNna(value: unknown): value is RespuestasNna {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;

  return (
    isBooleanRecord(v.cuidador, ['c1', 'c2', 'c3']) &&
    isNumberRecord(v.autorreporte, ['n1', 'n2', 'n3', 'n4', 'n5', 'n6']) &&
    typeof (v.autorreporte as Record<string, unknown>)?.n7 === 'boolean' &&
    typeof v.menorNoAcompanado === 'boolean' &&
    typeof v.cuidadorEnRojo === 'boolean'
  );
}
