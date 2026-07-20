import { Injectable } from '@nestjs/common';
import {
  Categoria,
  ResultadoTriaje,
  Sexo,
  Sintoma,
  StatusCaso,
} from '@prisma/client';

@Injectable()
export class CatalogosService {
  getOpciones() {
    return {
      sexo: Object.values(Sexo),
      categoria: Object.values(Categoria),
      status: Object.values(StatusCaso),
      sintomas: Object.values(Sintoma),
      semaforo: Object.values(ResultadoTriaje),
    };
  }
}
