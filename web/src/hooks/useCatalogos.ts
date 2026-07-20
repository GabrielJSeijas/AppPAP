import { useEffect, useState } from "react";
import {
  CATEGORIA_OPTIONS,
  SEMAFORO_OPTIONS,
  SEXO_OPTIONS,
  SINTOMAS_OPTIONS,
  STATUS_OPTIONS,
} from "@/lib/constants";
import { getCatalogos, type CatalogosOpciones } from "@/services/catalogos";

const FALLBACK: CatalogosOpciones = {
  sexo: SEXO_OPTIONS,
  categoria: CATEGORIA_OPTIONS,
  status: STATUS_OPTIONS,
  sintomas: SINTOMAS_OPTIONS,
  semaforo: SEMAFORO_OPTIONS,
};

let cache: CatalogosOpciones | null = null;
let pending: Promise<CatalogosOpciones> | null = null;

function fetchCatalogos(): Promise<CatalogosOpciones> {
  if (cache) return Promise.resolve(cache);

  if (!pending) {
    pending = getCatalogos()
      .then((data) => {
        cache = data;
        return data;
      })
      .catch(() => FALLBACK)
      .finally(() => {
        pending = null;
      });
  }

  return pending;
}

// Devuelve las opciones de los enums (sexo, categoria, status, sintomas,
// semaforo) tal como están definidas hoy en el backend. Mientras llega la
// respuesta se muestran las opciones locales de respaldo para no bloquear
// el formulario.
export function useCatalogos(): CatalogosOpciones {
  const [opciones, setOpciones] = useState<CatalogosOpciones>(
    cache ?? FALLBACK
  );

  useEffect(() => {
    let active = true;

    fetchCatalogos().then((data) => {
      if (active) setOpciones(data);
    });

    return () => {
      active = false;
    };
  }, []);

  return opciones;
}
