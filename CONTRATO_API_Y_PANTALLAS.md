# App PAP — Contrato de API y Pantallas (para Frontend)

**Stack frontend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + TanStack Query + React Hook Form + Zod + Recharts.

**Base URL del API (dev):** `http://localhost:3001/api` · **Prod:** `https://<backend>.onrender.com/api`

**Auth:** JWT Bearer en header `Authorization: Bearer <token>`. Login devuelve `accessToken` (15 min) y `refreshToken` (7 días). Endpoint de refresh: `POST /auth/refresh`.

**Roles:** `PSICOLOGO` · `SUPERVISOR` · `ADMIN` (coordinador de campamento).

---

## 1. Pantallas a construir (en orden de prioridad)

| # | Pantalla | Ruta sugerida | Quién la usa |
|---|----------|---------------|--------------|
| 1 | Login | `/login` | Todos |
| 2 | Lista de pacientes (con búsqueda, filtro por categoría/status/semáforo) | `/pacientes` | Psicólogo (los suyos), Admin/Supervisor (todos los del campamento) |
| 3 | Historia del caso — crear paciente (formulario único) | `/pacientes/nuevo` | Psicólogo |
| 4 | Ficha del paciente (datos + historial de triajes + badge semáforo) | `/pacientes/[id]` | Psicólogo, Supervisor |
| 5 | Aplicar cuestionario de triaje A (Adultos) | `/pacientes/[id]/triaje/adultos` | Psicólogo |
| 6 | Aplicar cuestionario de triaje B (NNA) | `/pacientes/[id]/triaje/nna` | Psicólogo |
| 7 | Resultado del triaje (semáforo grande + acciones recomendadas) | `/triajes/[id]` | Psicólogo |
| 8 | Dashboard del campamento | `/dashboard` | Admin, Supervisor |
| 9 | Bandeja de alertas (casos ROJOS) | `/alertas` | Admin, Supervisor |
| 10 | Gestión de psicólogos del campamento (registrar voluntarios) | `/admin/psicologos` | Admin |
| 11 | Pruebas proyectivas del paciente (subir/ver PDF y fotos) | `/pacientes/[id]/pruebas` | Terapeuta responsable y su supervisor (baja prioridad) |
| 12 | Perfil propio del psicólogo | `/perfil` | Todos |

**Nota de UX importante:** el backend en Render free se "duerme". Al cargar la app, hacer un `GET /health` y si tarda, mostrar pantalla "Iniciando servidor, espera unos segundos...".

---

## 2. Endpoints

### Auth
| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `{ accessToken, refreshToken, user: { id, email, role, psicologo } }` |
| POST | `/auth/refresh` | `{ refreshToken }` | `{ accessToken }` |
| GET | `/auth/me` | — | usuario actual con perfil |

### Psicólogos (ADMIN registra a los voluntarios de su campamento)
| Método | Ruta | Notas |
|---|---|---|
| POST | `/psicologos` | ADMIN. Body: `{ email, password, nombre, titulo, numeroPsicologo, cedula, especializacion, comision, supervisorId? }` |
| GET | `/psicologos` | ADMIN/SUPERVISOR. Lista del campamento |
| GET | `/psicologos/:id` | perfil |
| PATCH | `/psicologos/:id` | editar perfil propio o ADMIN |

### Pacientes (historia del caso — se llena una sola vez)
| Método | Ruta | Notas |
|---|---|---|
| POST | `/pacientes` | Body: `{ nombre, edad, sexo, sectorVivienda, categoria, motivoConsulta, status, necesidades?, sintomas[], riesgoSuicida }`. `campamentoId` y `psicologoId` los infiere el backend del token |
| GET | `/pacientes?search=&categoria=&status=&semaforo=&page=` | paginado. Psicólogo ve solo los suyos; ADMIN/SUPERVISOR todo el campamento |
| GET | `/pacientes/:id` | incluye último triaje y su semáforo |
| PATCH | `/pacientes/:id` | actualizar status, necesidades, síntomas |

**Enums que usa el frontend (mismos strings):**
- `sexo`: `FEMENINO | MASCULINO`
- `categoria`: `NINO | ADOLESCENTE | ADULTO | PERSONAL`
- `status`: `PAP | INTERVENCION_CRISIS | PSICOTERAPIA_BREVE | SEGUIMIENTO | REFERIDO`
- `sintomas`: `DEPRESION | ANSIEDAD | TRAUMA | DOLOR_FISICO | NA`
- `semaforo`: `VERDE | AMARILLO | ROJO`

**Regla de UI:** la categoría se puede autosugerir desde la edad (0-10 NINO, 11-17 ADOLESCENTE, 18+ ADULTO) pero debe poder cambiarse a PERSONAL manualmente.

### Triaje
| Método | Ruta | Notas |
|---|---|---|
| POST | `/pacientes/:id/triajes` | Body: `{ tipo: "ADULTOS" | "NNA", respuestas: {...} }`. **El backend calcula scores y semáforo** y devuelve el triaje completo con `resultadoCalculado` |
| GET | `/triajes/:id` | detalle |
| PATCH | `/triajes/:id/override` | `{ resultadoFinal, notasOverride }` — el psicólogo puede subir/bajar el color manualmente con justificación |
| GET | `/pacientes/:id/triajes` | historial |

**Estructura de `respuestas` — Cuestionario A (ADULTOS):**
```json
{
  "chequeoSeguridad": { "lugarSeguro": true, "heridoOTratamiento": false, "familiaresFallecidos": true, "personasACargo": false },
  "animoAnsiedad": { "i1": 2, "i2": 3, "i3": 1, "i4": 2 },
  "trauma": { "i5": true, "i6": true, "i7": false },
  "riesgoSuicida": { "i8": false, "i9": false, "plan": false, "intencion": false, "preparacion": false },
  "funcionamiento": { "i10": 2 },
  "termometro": 6,
  "derivadoA": "Psicoterapia breve"
}
```

**Estructura de `respuestas` — Cuestionario B (NNA):** valores `0=No, 1=A veces, 2=Muchas veces`
```json
{
  "cuidador": { "c1": true, "c2": true, "c3": false },
  "autorreporte": { "n1": 2, "n2": 2, "n3": 1, "n4": 1, "n5": 2, "n6": 1, "n7": false },
  "menorNoAcompanado": false,
  "cuidadorEnRojo": false,
  "derivadoA": ""
}
```

**Reglas del semáforo (las aplica el backend, pero el frontend debe poder mostrarlas):**
- **ROJO (atención hoy):** ideación activa/plan/intención/preparación (i9 o rama, o C3/N7 en NNA); o malestar severo (depresión 5-6, ansiedad 5-6 o trauma 3/3) con interferencia grave; o no puede cuidarse; NNA: menor no acompañado o cuidador en rojo. *El riesgo suicida manda sobre todo.*
- **AMARILLO (24-72h + seguimiento):** ideación pasiva (i8 sí, i9 no); o cualquier dominio positivo (depresión ≥3, ansiedad ≥3, trauma ≥2 síes); o interferencia moderada o termómetro ≥5; NNA: ≥2 ítems en "muchas veces", tristeza/miedo persistente, cambio conductual.
- **VERDE:** por debajo de todos los cortes.

**UI del cuestionario:** los ítems de riesgo suicida (8-9 / N7) deben mostrarse en un paso separado con advertencia visual de que se administran cara a cara. Si i9 = Sí, mostrar las 3 preguntas de rama (plan/intención/preparación).

### Dashboard (ADMIN / SUPERVISOR)
| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/dashboard?desde=&hasta=` | ver abajo |

```json
{
  "campamento": "Refugio San José",
  "psicologosActivos": 8,
  "atendidosHoy": { "ninos": 4, "adolescentes": 2, "adultos": 11, "personal": 1 },
  "totalPacientes": 156,
  "distribucionEdades": [{ "rango": "0-10", "count": 30 }, ...],
  "distribucionSexo": { "FEMENINO": 90, "MASCULINO": 66 },
  "motivosConsulta": [{ "motivo": "...", "count": 12 }, ...],
  "sintomasFrecuentes": [{ "sintoma": "ANSIEDAD", "count": 70 }, ...],
  "riesgoSuicida": { "adultos": 5, "nna": 2 },
  "semaforo": { "VERDE": 100, "AMARILLO": 45, "ROJO": 11 }
}
```

### Alertas
| Método | Ruta | Notas |
|---|---|---|
| GET | `/alertas?atendida=false` | bandeja de casos rojos |
| PATCH | `/alertas/:id/atender` | marcar atendida |

### Pruebas proyectivas (baja prioridad — dejar de último)
| Método | Ruta | Notas |
|---|---|---|
| POST | `/pacientes/:id/pruebas/presigned-upload` | `{ filename, mimeType, sizeBytes }` → devuelve `{ uploadUrl, storageKey }`. El frontend sube el archivo directo a R2 con PUT a esa URL |
| POST | `/pacientes/:id/pruebas` | confirma: `{ titulo, tipo, storageKey, mimeType, sizeBytes }` |
| GET | `/pacientes/:id/pruebas` | lista (solo terapeuta responsable y su supervisor) |
| GET | `/pruebas/:id/download` | devuelve URL firmada temporal de descarga |

### Utilidad
| Método | Ruta | Notas |
|---|---|---|
| GET | `/health` | para el "despertador" y la pantalla de carga |

---

## 3. Errores

Formato estándar de error del backend:
```json
{ "statusCode": 403, "message": "No tienes permiso para ver este paciente", "error": "Forbidden" }
```
Manejar: `401` (token vencido → intentar refresh → si falla, a login), `403` (sin permiso), `404`, `422` (validación, viene con array de mensajes por campo).

---

## 4. Convenciones

- Todas las fechas en ISO 8601 UTC.
- Paginación: `?page=1&limit=20` → respuesta `{ data: [...], total, page, totalPages }`.
- La documentación viva estará en Swagger: `http://localhost:3001/api/docs` (se actualiza sola con el código).
- Mientras el backend no tenga listo un endpoint, el frontend puede mockear con estas estructuras exactas — no van a cambiar sin avisar.
