import { apiFetch } from "./http";
import type {
  CategoriaPaciente,
  Semaforo,
  Sexo,
  Sintoma,
  StatusPaciente,
} from "@/types/pacientes";

export type CatalogosOpciones = {
  sexo: Sexo[];
  categoria: CategoriaPaciente[];
  status: StatusPaciente[];
  sintomas: Sintoma[];
  semaforo: Semaforo[];
};

export async function getCatalogos(): Promise<CatalogosOpciones> {
  return apiFetch<CatalogosOpciones>("/catalogos/opciones", {
    method: "GET",
    auth: true,
  });
}
