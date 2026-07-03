# App PAP

Plataforma de reporte y seguimiento psicológico para población afectada por el doble terremoto del 24 de junio de 2026 en Venezuela.

Los psicólogos voluntarios inician sesión, registran la historia de cada paciente/refugiado, aplican los cuestionarios de triaje (adultos y NNA), y el sistema calcula automáticamente un semáforo de prioridad (verde/amarillo/rojo) y alimenta un dashboard con estadísticas agregadas por campamento.

## Estructura del repo

```
AppPAP/
├── backend/     ← API en NestJS + Prisma + PostgreSQL
├── web/         ← Frontend en Next.js 15 + TypeScript + Tailwind
└── docs/
    ├── CONTRATO_API_Y_PANTALLAS.md   ← LEE ESTO PRIMERO. Endpoints, pantallas, estructuras de datos
    ├── ESQUELETO_PROYECTO.md          ← estructura de carpetas y orden sugerido de trabajo
    └── Cuestionarios_Triaje_Psicologico_Terremoto.pdf  ← formularios clínicos originales
```

**Antes de escribir código, lee `docs/CONTRATO_API_Y_PANTALLAS.md` completo.** Ahí están las 12 pantallas en orden de prioridad, todos los endpoints con sus bodies/respuestas exactos, y los enums que hay que usar tal cual (no inventar nombres nuevos).

---

## Requisitos previos (ambos)

- Node.js 20 LTS o superior
- pnpm (`npm install -g pnpm`)
- Git

---

## Backend — NestJS

```bash
cd backend
pnpm install
```

Si `pnpm install` avisa `[ERR_PNPM_IGNORED_BUILDS]`, es normal (paquetes como `bcrypt` o `sharp` piden permiso para compilar binarios nativos):
```bash
pnpm approve-builds
# marca todos con espacio, Enter para confirmar
pnpm install
```

Configura las variables de entorno:
```bash
cp .env.example .env
# edita .env con las credenciales reales (pídelas a Gabriel)
```

Genera el cliente de Prisma y aplica el schema a la base de datos:
```bash
npx prisma generate
npx prisma migrate dev
```

Levanta el servidor:
```bash
pnpm start:dev
```

API disponible en `http://localhost:3001/api` · Documentación interactiva (Swagger) en `http://localhost:3001/api/docs`.

---

## Frontend — Next.js

```bash
cd web
pnpm install
```

(mismo tema de `approve-builds` si aparece, especialmente con `sharp`)

Configura las variables de entorno:
```bash
cp .env.example .env.local
```

Levanta el servidor de desarrollo:
```bash
pnpm dev
```

Disponible en `http://localhost:3000`.

**Nota:** mientras el backend no tenga listos todos los endpoints, puedes mockear las respuestas usando exactamente las estructuras JSON del contrato de API — no van a cambiar sin avisar.

---

## Flujo de trabajo en Git

- `main` está protegida — nadie hace push directo.
- Cada tarea en su rama: `feat/nombre-de-la-tarea`.
- Pull Request + revisión de otro integrante antes de mergear.
- `.env` nunca se commitea (ya está en `.gitignore`); usa siempre `.env.example` como plantilla.

## Equipo

| Persona | Rol | Stack |
|---|---|---|
| Gabriel | Backend / líder técnico | NestJS, Prisma, PostgreSQL |
| — | Frontend | Next.js, TypeScript, Tailwind |
| — | Fullstack / DevOps / QA | Dashboard, deploys, tests |
