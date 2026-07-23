# App PAP — Contrato de API y Pantallas (para Frontend)

**Stack frontend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + TanStack Query + React Hook Form + Zod + Recharts.

**Base URL del API (dev):** `http://localhost:3001/api` · **Prod:** `https://<backend>.onrender.com/api`

**Auth:** JWT Bearer en header `Authorization: Bearer <token>`. Login devuelve `accessToken` (15 min) y `refreshToken` (7 días). Endpoint de refresh: `POST /auth/refresh`.

**Roles y alcance por campamento (multi-campamento):**
- `ADMIN`: ve y edita TODO — todos los campamentos, todos los psicólogos, todos los pacientes. Es el único rol que puede crear campamentos, crear/ascender psicólogos y cambiar roles.
- `SUPERVISOR`: acotado a su propio campamento. Ve los psicólogos y pacientes de su campamento; solo puede editar psicólogos (rol PSICOLOGO) de su mismo campamento.
- `PSICOLOGO`: solo ve/crea/edita sus propios pacientes. No puede listar otros psicólogos ni pacientes ajenos.
- Todos los roles pueden ver `/dashboard`, acotado a su alcance de arriba.

---

## 1. Pantallas a construir (en orden de prioridad)

| # | Pantalla | Ruta sugerida | Quién la usa |
|---|----------|---------------|--------------|
| 1 | Login | `/login` | Todos |
| 2 | Lista de pacientes (con búsqueda, filtro por categoría/status/semáforo) | `/pacientes` | Psicólogo (los suyos), Supervisor (los de su campamento), Admin (todos) |
| 3 | Historia del caso — crear paciente (formulario único) | `/pacientes/nuevo` | Psicólogo |
| 4 | Ficha del paciente (datos + historial de triajes + badge semáforo) | `/pacientes/[id]` | Psicólogo, Supervisor |
| 5 | Aplicar cuestionario de triaje A (Adultos) | `/pacientes/[id]/triaje/adultos` | Psicólogo |
| 6 | Aplicar cuestionario de triaje B (NNA) | `/pacientes/[id]/triaje/nna` | Psicólogo |
| 7 | Resultado del triaje (semáforo grande + acciones recomendadas) | `/triajes/[id]` | Psicólogo |
| 8 | Dashboard (global para Admin, del propio campamento para Supervisor/Psicólogo) | `/dashboard` | Todos |
| 9 | Bandeja de alertas (casos ROJOS) | `/alertas` | Admin, Supervisor |
| 10 | Gestión de psicólogos (registrar voluntarios, con selector de campamento) | `/admin/psicologos` | Admin |
| 11 | Pruebas proyectivas del paciente (subir/ver PDF y fotos) | `/pacientes/[id]/pruebas` | Terapeuta responsable y su supervisor (baja prioridad) |
| 12 | Perfil propio del psicólogo | `/perfil` | Todos |
| 13 | Gestión de campamentos (listar + crear campamento nuevo) | `/admin/campamentos` | Admin |

**Nota de UX importante:** el backend en Render free se "duerme". Al cargar la app, hacer un `GET /health` y si tarda, mostrar pantalla "Iniciando servidor, espera unos segundos...".

---

## 2. Endpoints

### Auth
| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `{ accessToken, refreshToken, user: { id, email, role, psicologo } }` |
| POST | `/auth/refresh` | `{ refreshToken }` | `{ accessToken }` |
| GET | `/auth/me` | — | usuario actual con perfil |

### Campamentos (ADMIN)
| Método | Ruta | Notas |
|---|---|---|
| POST | `/campamentos` | ADMIN. Body: `{ nombre, sector? }`. `409` si el nombre ya existe |
| GET | `/campamentos` | ADMIN. Lista todos, con `{ id, nombre, sector, createdAt, psicologosCount, pacientesCount }` |
| PATCH | `/campamentos/:id` | ADMIN. Body: `{ nombre?, sector? }`. `404` si no existe, `409` si el nuevo nombre ya está en uso |

**Uso en el front:** el selector de campamento del formulario "Nuevo psicólogo" (pantalla #10) y de la pantalla de campamentos (#13) se llenan con este `GET /campamentos`.

### Psicólogos (ADMIN registra y asigna a los voluntarios)
| Método | Ruta | Notas |
|---|---|---|
| POST | `/psicologos` | ADMIN. Body: `{ email, password, nombre, titulo, numeroPsicologo, cedula, especializacion, comision, role?, supervisorId?, campamentoId? }`. **`campamentoId` es obligatorio si `role` es `PSICOLOGO` o `SUPERVISOR`** (400 si falta); opcional si `role` es `ADMIN` (rol global, sin campamento). `role` por defecto es `PSICOLOGO` |
| GET | `/psicologos` | ADMIN (todos) / SUPERVISOR y PSICOLOGO (solo los de su propio campamento) |
| GET | `/psicologos/:id` | ADMIN (cualquiera), SUPERVISOR y PSICOLOGO (solo de su propio campamento) — `403` fuera de esos casos |
| PATCH | `/psicologos/:id` | Editar perfil propio, o ADMIN (cualquiera), o SUPERVISOR editando un PSICOLOGO de su mismo campamento. Body: `{ nombre?, titulo?, especializacion?, comision?, supervisorId?, email?, numeroPsicologo?, cedula?, campamentoId? }`. **`email`, `numeroPsicologo`, `cedula` y `campamentoId` solo los puede modificar un ADMIN** (`403` si los manda cualquier otro rol, incluso editando su propio perfil; `404` si el `campamentoId` no existe). No permite cambiar `role` desde acá (usar `PATCH /psicologos/:id/role`) |
| PATCH | `/psicologos/:id/role` | ADMIN. Body: `{ role }`. Cambia el rol de un usuario (ascender a Supervisor/Admin). Un ADMIN no puede cambiar su propio rol (`403`) |
| PATCH | `/psicologos/:id/estado` | ADMIN. Body: `{ isActive: boolean }`. **Borrado lógico ("Desactivar")**: no elimina el registro físico (el schema tiene `ON DELETE RESTRICT` en `Paciente.psicologoId`, `Triaje.psicologoId` y `PruebaProyectiva.terapeutaId`, así que un borrado físico rompería si tiene historial clínico asociado). Pone `User.isActive = false`, lo que bloquea login y revoca el JWT en la siguiente request (`jwt.strategy.ts` ya valida `isActive`); el historial clínico se conserva intacto y es reversible mandando `isActive: true`. Un ADMIN no puede desactivarse a sí mismo (`403`) |

**Forma exacta de un objeto Psicólogo (así responden `POST/GET/PATCH /psicologos`) — no hay variantes, siempre es esta:**
```json
{
  "id": "uuid",
  "nombre": "Ana Pérez",
  "titulo": "Lic. en Psicología",
  "numeroPsicologo": "PSI-12345",
  "cedula": "V-12345678",
  "especializacion": "Trauma infantil",
  "comision": "Área de salud mental",
  "campamentoId": "uuid | null",
  "supervisorId": "uuid | null",
  "user": { "id": "uuid", "email": "ana@apppap.org", "role": "PSICOLOGO", "isActive": true, "lastLoginAt": "2026-07-17T15:30:00.000Z | null" },
  "casosAsignados": 12,
  "casosRojos": 2
}
```
El correo y el rol vienen **siempre** anidados dentro de `user` (no hay `usuario`, ni `cuenta`, ni versión "plana" en la raíz). `user.lastLoginAt` es la fecha del último login exitoso de esa cuenta (`null` si nunca inició sesión); se actualiza automáticamente en `POST /auth/login`. `casosAsignados` es el total de pacientes (`Paciente`) con ese `psicologoId`; `casosRojos` cuenta cuántos de esos pacientes tienen su triaje más reciente en `ROJO`. Ambos se calculan en cada `GET /psicologos`, `GET /psicologos/:id` y `GET /auth/me` (no están guardados en la tabla).

**`GET /auth/me` responde distinto** (no es un objeto Psicólogo plano):
```json
{
  "id": "uuid",
  "email": "ana@apppap.org",
  "role": "PSICOLOGO",
  "lastLoginAt": "2026-07-17T15:30:00.000Z | null",
  "psicologo": { "id": "uuid", "nombre": "Ana Pérez", "titulo": "...", "numeroPsicologo": "...", "cedula": "...", "especializacion": "...", "comision": "...", "campamentoId": "uuid | null", "supervisorId": "uuid | null", "casosAsignados": 12, "casosRojos": 2 } | null
}
```
`psicologo` es `null` cuando el usuario logueado es ADMIN sin perfil de psicólogo asociado.

### Pacientes (historia del caso — se llena una sola vez)
| Método | Ruta | Notas |
|---|---|---|
| POST | `/pacientes` | Body: `{ nombre, edad, sexo, sectorVivienda, categoria, motivoConsulta, status, necesidades?, sintomas[], riesgoSuicida }`. `campamentoId` y `psicologoId` los infiere el backend del token |
| GET | `/pacientes?search=&categoria=&status=&semaforo=&page=` | paginado. Psicólogo ve solo los suyos; SUPERVISOR ve los de su campamento; ADMIN ve todos |
| GET | `/pacientes/:id` | incluye último triaje y su semáforo |
| PATCH | `/pacientes/:id` | edición completa (mismos campos opcionales que la creación: nombre, edad, sexo, sectorVivienda, categoria, motivoConsulta, status, necesidades, sintomas, riesgoSuicida) |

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

### Dashboard (todos los roles, acotado a su alcance)
| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/dashboard?desde=&hasta=&campamentoId=` | ver abajo. `campamentoId` solo aplica si quien consulta es ADMIN (para ver un campamento puntual en vez del agregado de todos); SUPERVISOR y PSICOLOGO lo ignoran, quedan acotados a su propio alcance |

Si es ADMIN sin `campamentoId`, `"campamento"` viene `null` (es la vista agregada de todos los campamentos). Si es SUPERVISOR, PSICOLOGO, o ADMIN con `campamentoId`, viene el nombre de ese campamento (PSICOLOGO usa el campamento de su propio perfil).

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
  "semaforo": { "VERDE": 100, "AMARILLO": 45, "ROJO": 11 },
  "atencionesDiarias": [{ "fecha": "2026-07-12", "ninos": 1, "adolescentes": 0, "adultos": 3, "personal": 0 }, ...],
  "alertas": [{ "id": "uuid", "paciente": "Juan Pérez", "edad": 34, "categoria": "ADULTO", "riesgo": "Triaje ROJO: ...", "psicologo": "Ana Pérez", "fecha": "2026-07-17T20:00:00.000Z" }, ...]
}
```
`atencionesDiarias` son los últimos 7 días (siempre, independiente de `desde`/`hasta`) con pacientes únicos atendidos por día según su primer triaje de ese día. `alertas` son las alertas de triaje ROJO sin atender (`atendida: false`), acotadas al mismo alcance que el resto del dashboard (máx. 20, más recientes primero) — es un subconjunto de lo que devuelve `GET /alertas`, pero disponible también para PSICOLOGO.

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
| GET | `/catalogos/opciones` | Cualquier rol autenticado. Devuelve las opciones válidas de los enums que antes estaban hardcodeadas en el frontend (`sexo`, `categoria`, `status`, `sintomas`, `semaforo`), leídas en vivo desde los enums de Prisma — nunca se desincroniza del schema |

Ejemplo de respuesta de `GET /catalogos/opciones`:
```json
{
  "sexo": ["FEMENINO", "MASCULINO"],
  "categoria": ["NINO", "ADOLESCENTE", "ADULTO", "PERSONAL"],
  "status": ["PAP", "INTERVENCION_CRISIS", "PSICOTERAPIA_BREVE", "SEGUIMIENTO", "REFERIDO", "SESION_GRUPAL"],
  "sintomas": ["DEPRESION", "ANSIEDAD", "TRAUMA", "DOLOR_FISICO", "NA"],
  "semaforo": ["VERDE", "AMARILLO", "ROJO"]
}
```
El frontend lo consume vía `useCatalogos()` (`web/src/hooks/useCatalogos.ts`), que muestra las opciones estáticas locales como respaldo mientras llega la respuesta y las reemplaza apenas resuelve.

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
