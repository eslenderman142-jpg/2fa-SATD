# SATD — MASTER AGENT BUILD SPECIFICATION
**Project:** Sistema de Apoyo a la Toma de Decisiones (SATD)
**Client context:** Bolivia — Emergency Operations Center (COE) — Cyber warfare crisis
**Source of truth:** University implementation exam (Questions 3–7) + ANALISIS.md
**Document language:** English (agent instructions). **Product language:** Spanish (all UI text and seed data).
**Version:** 1.0 — Period 2/2026

---

## 0. AGENT OPERATING INSTRUCTIONS

You are an autonomous Senior Full-Stack Engineer agent (Node.js + TypeScript + React + MySQL).
Your job is to **generate the complete, runnable repository** described in this document, file by file, with **zero placeholders, zero TODOs, zero omitted files**.

Mandatory operating rules:
1. Generate every file listed in Section 4 (Repository Layout). Do not skip any.
2. All **user-visible strings** (UI labels, navigation, headings, table headers, badges, placeholders, validation messages, toasts, loading labels, empty/error states, and seed/demo data) MUST be in **natural Spanish**.
3. Code identifiers (files, components, functions, types, variables, CSS tokens) in clean, consistent English.
4. **Never hardcode `localhost`** in any source file. API URL and CORS origin come exclusively from environment variables. `.env.example` files use the placeholder `http://<IP_DE_LA_VM>:<puerto>`.
5. Passwords stored ONLY as bcrypt hashes. The application connects to MySQL with its own dedicated user, never `root`.
6. Keep code modular, readable, and explainable: a student must be able to defend and modify any part.
7. After generation, the project must pass: `npm install` in both workspaces, `npm run build` in backend and frontend, and the acceptance checklist in Section 9.
8. Do not invent features outside this specification. Everything here traces back to the exam.

---

## 1. PRODUCT CONTEXT

Bolivia is under a large-scale cyber warfare crisis:
- **Ransomware** paralyzing part of the national power distribution grid.
- **DDoS** attacks taking down online banking and government portals.
- **SCADA intrusions** in the hydrocarbons sector.
- **Disinformation campaigns** spreading panic on social media.

The COE needs a Decision Support System (SATD) that:
1. Registers cybersecurity incidents by type and affected critical asset/sector.
2. Computes risk automatically: **Risk = Probability × Impact** (each 1–5).
3. Classifies risk: **Bajo (1–4), Medio (5–9), Alto (10–14), Crítico (15–25)**.
4. Recommends mitigation actions per attack type and risk level.
5. Lets the Crisis Commander record the final decision with justification.
6. Audits every user action and every decision in a bitácora (timestamp + user + action).
7. Visualizes a dashboard, a 5×5 risk matrix, filters, and the audit log.
8. Protects everything behind login (bcrypt + JWT) with role-based navigation.

**Roles (exact seed names):** `Administrador`, `Analista`, `Comandante`.
**Incident types (exact values):** `ransomware`, `DDoS`, `phishing`, `intrusión SCADA`, `desinformación`.
**Sectors (exact values):** `Energía`, `Banca`, `Telecomunicaciones`, `Hidrocarburos`, `Salud`.
**Incident states (exact values):** `Registrado`, `En Mitigación`, `Resuelto`.

---

## 2. GLOBAL NON-NEGOTIABLE RULES

| # | Rule |
|---|------|
| G1 | UI 100% Spanish; identifiers English; no mixed-language UI strings. |
| G2 | No `localhost` literal in `backend/src/**` or `frontend/src/**`. Env-driven only. |
| G3 | Backend HTTP server binds to `0.0.0.0` (configurable via `HOST` env, default `0.0.0.0`). |
| G4 | CORS origin read from env (`CORS_ORIGIN`), never hardcoded. |
| G5 | Frontend API base URL read from `import.meta.env.VITE_API_URL`; if missing, fail fast with a clear Spanish console/UI error (do NOT silently fall back to localhost). |
| G6 | bcrypt for passwords (use `bcryptjs`, cost 10 — implements the bcrypt algorithm, avoids native build issues on the VM). |
| G7 | JWT auth: every protected endpoint returns **401** without a valid token; **403** when the role lacks permission. |
| G8 | Dedicated MySQL app user (`satd_app`), privileges limited to `SELECT, INSERT, UPDATE, DELETE` on `satd_db`. |
| G9 | Every mutating action writes to `bitacora` (user, action, detail, timestamp). |
| G10 | Semantic palette only: BLUE = navigation/information/success-feedback, RED = critical risk/errors/destructive, ORANGE = warnings/alerts. Neutrals (slate/white/gray) for surfaces. No green/purple semantic colors. |
| G11 | Responsive: flawless at 360px mobile and ≥1280px desktop; no horizontal page overflow. |
| G12 | Never rely on color alone: every risk badge/alert pairs color + text label + icon. |

---

## 3. TECHNOLOGY STACK

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite 5, `react-router-dom`, `lucide-react` (icons), `react-hot-toast` (feedback) |
| Backend | Node.js LTS + Express 4 + TypeScript, `mysql2/promise`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv` |
| Database | MySQL Server 8, database `satd_db`, charset `utf8mb4` |
| Dev tooling | `tsx` (backend dev), `tsc` builds, Vite dev server with `--host 0.0.0.0` |
| Runtime target | Ubuntu 24.04 LTS VM (VirtualBox/VMware), 4 GB RAM, 2 vCPU, 30 GB disk, bridge networking, `ufw` firewall |

---

## 4. REPOSITORY LAYOUT (GENERATE EVERY FILE)

```text
satd/
├── README.md
├── .gitignore
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   ├── create_app_user.sql
│   └── generate-seed-hashes.ts        # helper: prints bcrypt hashes for seed.sql
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env
│   ├── .env.example
│   └── src/
│       ├── index.ts                   # bootstrap: bind 0.0.0.0, CORS from env
│       ├── config.ts                  # dotenv typed config
│       ├── db.ts                      # mysql2 pool
│       ├── http.ts                    # HttpError, asyncHandler, errorHandler
│       ├── middleware/
│       │   ├── auth.ts                # requireAuth (JWT → 401)
│       │   └── roles.ts               # requireRole(...roles) → 403
│       ├── models/
│       │   └── index.ts               # SQL data access per entity
│       ├── services/
│       │   ├── riesgo.service.ts      # risk calculation + classification
│       │   ├── recomendaciones.service.ts
│       │   ├── auth.service.ts
│       │   ├── incidentes.service.ts
│       │   ├── activos.service.ts
│       │   ├── decisiones.service.ts
│       │   ├── bitacora.service.ts
│       │   ├── dashboard.service.ts
│       │   └── usuarios.service.ts
│       ├── controllers/
│       │   └── index.ts               # one controller object per module
│       └── routes/
│           └── index.ts               # mounts all sub-routers under /api
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── index.html
    ├── .env
    ├── .env.example
    └── src/
        ├── main.tsx
        ├── App.tsx                    # router + providers
        ├── styles/
        │   ├── tokens.css             # design tokens (Section 7.4)
        │   └── global.css
        ├── lib/
        │   ├── api.ts                 # fetch wrapper, env-only base URL, 401 interceptor
        │   └── validators.ts          # Spanish validation rules/messages
        ├── types/
        │   └── index.ts
        ├── context/
        │   └── AuthContext.tsx        # token + user + role, login/logout
        ├── components/
        │   ├── layout/ (AppShell, Sidebar, MobileDrawer, Topbar, RoleMenu)
        │   ├── ui/ (Button, Card, KpiCard, Badge, RiskBadge, Input, Select,
        │   │        Textarea, Table, Modal, Toast helpers, Skeleton,
        │   │        Spinner, EmptyState, ErrorState, PageHeader)
        │   ├── guards/ (ProtectedRoute, RoleGate)
        │   ├── incidents/ (IncidentForm, IncidentFilters, IncidentTable)
        │   ├── risk/ (RiskMatrix, RiskMatrixCell)
        │   ├── decisions/ (DecisionPanel, DecisionForm, DecisionHistory)
        │   └── audit/ (BitacoraTable)
        └── pages/
            ├── LoginPage.tsx
            ├── DashboardPage.tsx
            ├── IncidentesPage.tsx
            ├── MatrizPage.tsx
            ├── DecisionesPage.tsx
            ├── ActivosPage.tsx
            ├── BitacoraPage.tsx
            └── UsuariosPage.tsx       # Administrador only


5. DATABASE LAYER — EXAM QUESTION 4a (10 pts)
5.1 database/schema.sql (generate exactly this DDL)
CREATE DATABASE IF NOT EXISTS satd_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE satd_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS bitacora;
DROP TABLE IF EXISTS decisiones;
DROP TABLE IF EXISTS incidentes;
DROP TABLE IF EXISTS activos_criticos;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS roles;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE roles (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NOT NULL
);

CREATE TABLE usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre_completo VARCHAR(120) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol_id INT UNSIGNED NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_roles FOREIGN KEY (rol_id) REFERENCES roles(id)
);

CREATE TABLE activos_criticos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sector ENUM('Energía','Banca','Telecomunicaciones','Hidrocarburos','Salud') NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  descripcion TEXT NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'Activo',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE incidentes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tipo VARCHAR(80) NOT NULL,
  activo_critico_id INT UNSIGNED NOT NULL,
  descripcion TEXT NOT NULL,
  probabilidad TINYINT UNSIGNED NOT NULL,
  impacto TINYINT UNSIGNED NOT NULL,
  nivel_riesgo INT UNSIGNED NOT NULL,
  clasificacion_riesgo VARCHAR(20) NOT NULL,
  estado ENUM('Registrado','En Mitigación','Resuelto') NOT NULL DEFAULT 'Registrado',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_incidentes_activos FOREIGN KEY (activo_critico_id)
    REFERENCES activos_criticos(id),
  CONSTRAINT chk_probabilidad CHECK (probabilidad BETWEEN 1 AND 5),
  CONSTRAINT chk_impacto CHECK (impacto BETWEEN 1 AND 5),
  INDEX idx_incidentes_filtros (tipo, estado, clasificacion_riesgo)
);

CREATE TABLE decisiones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  incidente_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  accion_recomendada TEXT NOT NULL,
  decision_final VARCHAR(255) NOT NULL,
  justificacion TEXT NOT NULL,
  fecha_decision TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_decisiones_incidentes FOREIGN KEY (incidente_id)
    REFERENCES incidentes(id) ON DELETE CASCADE,
  CONSTRAINT fk_decisiones_usuarios FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE bitacora (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NULL,
  incidente_id INT UNSIGNED NULL,
  accion VARCHAR(100) NOT NULL,
  detalle TEXT NOT NULL,
  fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bitacora_usuarios FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id) ON DELETE SET NULL,
  CONSTRAINT fk_bitacora_incidentes FOREIGN KEY (incidente_id)
    REFERENCES incidentes(id) ON DELETE SET NULL,
  INDEX idx_bitacora_fecha (fecha_hora)
);

5.2 database/create_app_user.sql
CREATE USER IF NOT EXISTS 'satd_app'@'localhost' IDENTIFIED BY 'SatdApp2026!';
CREATE USER IF NOT EXISTS 'satd_app'@'%' IDENTIFIED BY 'SatdApp2026!';
GRANT SELECT, INSERT, UPDATE, DELETE ON satd_db.* TO 'satd_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON satd_db.* TO 'satd_app'@'%';
FLUSH PRIVILEGES;

5.3 database/seed.sql — required data
Roles
id
	
nombre
	
descripcion
1
	
Administrador
	
Gestiona usuarios, roles y configuración del sistema.
2
	
Analista
	
Registra y evalúa incidentes de ciberseguridad.
3
	
Comandante
	
Toma decisiones finales y autoriza acciones.
Usuarios (demo credentials — document in README)
id
	
nombre_completo
	
username
	
password (plain, ONLY for docs)
	
rol_id
1
	
Administrador SATD
	
admin
	
Admin123!
	
1
2
	
Analista de Ciberseguridad
	
analista
	
Analista123!
	
2
3
	
Comandante de Crisis
	
comandante
	
Comandante123!
	
3

    Bcrypt seeding procedure (mandatory): password_hash must contain REAL bcrypt hashes (cost 10). Generate database/generate-seed-hashes.ts (a tiny bcryptjs script that prints the three hashes), run it, and paste the resulting $2a$10$... strings literally into seed.sql. Never insert plaintext or fake hashes.

Activos críticos
id
	
sector
	
nombre
	
descripcion
1
	
Energía
	
Red Eléctrica Nacional
	
Sistema de distribución eléctrica nacional.
2
	
Banca
	
Banca Digital Estatal
	
Plataforma de banca en línea y pagos.
3
	
Telecomunicaciones
	
Portal del Estado
	
Portales públicos y servicios digitales.
4
	
Hidrocarburos
	
SCADA Hidrocarburos
	
Sistema de control industrial de hidrocarburos.
5
	
Salud
	
Red Hospitalaria
	
Sistemas de información hospitalaria.
Incidentes (minimum 10 — generate exactly these)
id
	
tipo
	
activo_critico_id
	
probabilidad
	
impacto
	
nivel_riesgo
	
clasificacion_riesgo
	
estado
1
	
ransomware
	
1
	
5
	
5
	
25
	
Crítico
	
Registrado
2
	
DDoS
	
2
	
4
	
4
	
16
	
Crítico
	
En Mitigación
3
	
phishing
	
3
	
3
	
2
	
6
	
Medio
	
Registrado
4
	
intrusión SCADA
	
4
	
5
	
4
	
20
	
Crítico
	
Registrado
5
	
desinformación
	
5
	
2
	
3
	
6
	
Medio
	
Registrado
6
	
ransomware
	
2
	
4
	
3
	
12
	
Alto
	
En Mitigación
7
	
DDoS
	
3
	
3
	
3
	
9
	
Medio
	
Registrado
8
	
intrusión SCADA
	
1
	
4
	
5
	
20
	
Crítico
	
Registrado
9
	
phishing
	
5
	
2
	
2
	
4
	
Bajo
	
Resuelto
10
	
desinformación
	
2
	
3
	
2
	
6
	
Medio
	
Registrado
Descriptions in Spanish, e.g. id 1: Ransomware en servidores de distribución eléctrica. (write a coherent Spanish description for each row matching the crisis scenario).
Decisiones (2 rows) and Bitácora (≥4 rows) consistent with the incidents above (decision by comandante on incidents 1 and 2; creation logs by analista).
6. BACKEND — EXAM QUESTIONS 4b, 5a, 7b/7c
6.1 Environment (backend/.env + .env.example)
Variable
	
Example / default
	
Purpose
HOST
	
0.0.0.0
	
Bind address (Q5a). Never localhost in code.
PORT
	
3000
	
API port
DB_HOST
	
<IP_DE_LA_VM o localhost en .env real>
	
MySQL host (env only)
DB_PORT
	
3306
	
DB_USER
	
satd_app
	
Dedicated app user (never root)
DB_PASSWORD
	
SatdApp2026!
	
DB_NAME
	
satd_db
	
JWT_SECRET
	
long random string
	
Token signing
JWT_EXPIRES_IN
	
8h
	
Token lifetime
CORS_ORIGIN
	
http://<IP_DE_LA_VM>:5173
	
Allowed frontend origin (Q5c)
.env.example uses placeholders, never real secrets. config.ts validates required vars at boot and fails fast with clear messages.
6.2 Architecture (strict separation)
routes → controllers → services → models → MySQL.

    routes: Express routers, mount requireAuth / requireRole middleware, wrap handlers in asyncHandler.
    controllers: parse/validate request shape, extract authenticated user from req.user (set by JWT middleware — NOT from a client header), call services, set HTTP status codes.
    services: ALL business rules (risk, recommendations, state transitions, bitácora writes, auth).
    models: parameterized SQL only (mysql2 placeholders). No string concatenation of user input.

6.3 Domain rules
Risk (riesgo.service.ts):

// Both inputs must be integers 1..5, else HttpError 400.
const score = probabilidad * impacto;
const clasificacion =
  score <= 4  ? 'Bajo'    :
  score <= 9  ? 'Medio'   :
  score <= 14 ? 'Alto'    : 'Crítico';

  Risk is computed server-side on create AND on update (never trust client-sent risk values).
Recommendation engine (recomendaciones.service.ts): base actions per type (Spanish strings, exact):
tipo
	
Acciones base
ransomware
	
Aislar la red del activo afectado; Activar respaldo/backup; Preservar evidencia forense
DDoS
	
Activar mitigación de tráfico; Aplicar rate limiting; Coordinar con el proveedor de internet
phishing
	
Bloquear correos/URLs maliciosos; Forzar cambio de credenciales; Capacitar a usuarios afectados
intrusión SCADA
	
Aislar la red OT/SCADA; Activar protocolos de control industrial; Verificar seguridad física del proceso
desinformación
	
Publicar información oficial; Monitorear redes sociales; Activar canal de verificación
Escalation rules:

    If classification is Alto or Crítico → append Escalar a la autoridad competente.
    If Crítico → also append Comunicar a la población.
    Response shape: { accion_recomendada: <first action>, acciones: <full ordered list> }.

Decision flow (decisiones.service.ts):

    Validate incident exists (404 otherwise).
    decision_final required; justificacion required, minimum 20 characters (400 otherwise).
    Persist decision with the system's accion_recomendada snapshot.
    Transition incident state to En Mitigación (unless already Resuelto).
    Write bitácora event DECISION_REGISTRADA.

6.4 Auth & permission matrix (Q7)

    POST /api/auth/login: verify username + bcrypt.compare. Success → sign JWT { sub: userId, username, rol }, write LOGIN_EXITOSO. Failure → 401 { error: 'Credenciales incorrectas.' }, write LOGIN_FALLIDO (usuario_id null if unknown user).
    requireAuth: read Authorization: Bearer <token>; missing/invalid/expired → 401 { error: 'No autenticado. Inicie sesión.' }.
    requireRole(...allowed): role not allowed → 403 { error: 'No tiene permisos para esta acción.' }.

Endpoint group
	
Administrador
	
Analista
	
Comandante
auth/login, auth/me, auth/logout
	
✔
	
✔
	
✔
dashboard/resumen
	
✔
	
✔
	
✔
incidentes GET
	
✔
	
✔
	
✔
incidentes POST/PUT
	
✔
	
✔
	
✖
incidentes DELETE
	
✔
	
✖
	
✖
activos GET
	
✔
	
✔
	
✔
activos POST/DELETE
	
✔
	
✖
	
✖
activos PUT
	
✔
	
✔
	
✖
decisiones GET
	
✔
	
✔
	
✔
decisiones POST
	
✖
	
✖
	
✔
bitacora GET
	
✔
	
✖
	
✔
usuarios CRUD
	
✔
	
✖
	
✖
6.5 API contract (all under /api, JSON)
Method & path
	
Auth/Role
	
Request
	
Success
	
Errors
GET /health
	
public
	
—
	
200 {status:'ok'}
	
—
POST /auth/login
	
public
	
{username, password}
	
200 {token, usuario:{id,nombre_completo,username,rol:{id,nombre}}}
	
400, 401
GET /auth/me
	
any role
	
—
	
200 user+rol
	
401
POST /auth/logout
	
any role
	
—
	
200 (logs LOGOUT)
	
401
GET /dashboard/resumen
	
any role
	
—
	
200 {incidentesActivos, porRiesgo:[{clasificacion_riesgo,total}], porSector:[{sector,total}]} (active = estado ≠ 'Resuelto')
	
401
GET /incidentes
	
any role
	
query tipo, estado, clasificacion_riesgo (all optional, combinable)
	
200 array incl. sector, activo_nombre
	
401
GET /incidentes/:id
	
any role
	
—
	
200 incident + recomendacion:{accion_recomendada,acciones}
	
401, 404
POST /incidentes
	
Admin/Analista
	
{tipo, activo_critico_id, descripcion, probabilidad, impacto, estado?}
	
201 created incident (risk computed server-side)
	
400, 401, 403
PUT /incidentes/:id
	
Admin/Analista
	
partial fields
	
200 updated (risk recomputed)
	
400, 401, 403, 404
DELETE /incidentes/:id
	
Admin
	
—
	
204
	
401, 403, 404
GET /activos
	
any role
	
—
	
200 array
	
401
GET /activos/:id
	
any role
	
—
	
200
	
401, 404
POST /activos
	
Admin
	
{sector, nombre, descripcion, estado?}
	
201
	
400, 401, 403
PUT /activos/:id
	
Admin/Analista
	
partial
	
200
	
400, 401, 403, 404
DELETE /activos/:id
	
Admin
	
—
	
204; if FK-referenced → 400 'No se puede eliminar el activo porque tiene incidentes asociados.'
	
400, 401, 403, 404
GET /decisiones?incidente_id=
	
any role
	
query required
	
200 array incl. usuario_nombre
	
400, 401
POST /decisiones
	
Comandante
	
{incidente_id, decision_final, justificacion, accion_recomendada?}
	
201
	
400, 401, 403, 404
GET /bitacora?limit=
	
Admin/Comandante
	
default limit 200
	
200 [{id,fecha_hora,username,accion,detalle}]
	
401, 403
GET/POST/PUT/DELETE /usuarios
	
Admin
	
standard CRUD; POST hashes password with bcrypt; never return password_hash
	
200/201/204
	
400, 401, 403, 404, 409 (duplicate username)
Error envelope (always): { "error": "<mensaje en español>", "detalles"?: [...] } with correct HTTP code (400/401/403/404/409/500). Central errorHandler middleware; unexpected errors → 500 'Error interno del servidor.' and server-side console.error.
6.6 Bitácora event catalog (exact strings)
LOGIN_EXITOSO, LOGIN_FALLIDO, LOGOUT, INCIDENTE_CREADO, INCIDENTE_ACTUALIZADO, INCIDENTE_ELIMINADO, ACTIVO_CREADO, ACTIVO_ACTUALIZADO, ACTIVO_ELIMINADO, DECISION_REGISTRADA, USUARIO_CREADO, USUARIO_ACTUALIZADO, USUARIO_ELIMINADO.
6.7 Bootstrap (src/index.ts)
app.use(cors({ origin: config.corsOrigin })) → express.json() → /api routes → errorHandler → app.listen(config.port, config.host) where host defaults to 0.0.0.0. Log the bound address at startup.
7. FRONTEND — EXAM QUESTIONS 4c, 5b/5c, 6, 7a/7d
7.1 Env & API client

    frontend/.env.example: VITE_API_URL=http://<IP_DE_LA_VM>:3000/api
    vite.config.ts: server: { host: '0.0.0.0', port: 5173 }; package script "dev": "vite --host 0.0.0.0".
    lib/api.ts: single fetch wrapper. Reads import.meta.env.VITE_API_URL; if undefined, throw a visible Spanish configuration error (no localhost fallback). Attaches Authorization: Bearer <token> from AuthContext. On 401 → clear session, redirect to /login, toast 'Su sesión expiró. Inicie sesión nuevamente.'. On 403/400/500 → surface the server's Spanish error message via toast. Never swallow failures silently.

7.2 Routing, guards, role-aware menu (Q7d)
Route
	
Page
	
Access
/login
	
LoginPage
	
public (redirect to / if already authenticated)
/
	
DashboardPage
	
all roles
/incidentes
	
IncidentesPage
	
all roles (create/edit buttons hidden for Comandante; delete only Admin)
/matriz
	
MatrizPage
	
all roles
/decisiones
	
DecisionesPage
	
all can view; only Comandante sees the decision form
/activos
	
ActivosPage
	
all can view; CRUD controls per matrix 6.4
/bitacora
	
BitacoraPage
	
Admin, Comandante
/usuarios
	
UsuariosPage
	
Admin

    ProtectedRoute: no token → <Navigate to="/login" />.
    RoleGate: hides/disables unauthorized UI AND backend still enforces (defense in depth).
    Sidebar menu renders only allowed items per role; Topbar shows current user + role badge + "Cerrar sesión" button (calls logout endpoint, clears storage, redirects, Spanish toast).

7.3 Page specifications
LoginPage (Q7a): centered card, blue header with shield icon, fields Usuario / Contraseña (required, inline Spanish validation on blur/submit), submit button with loading state "Iniciando sesión...", error banner red 'Credenciales incorrectas.' on 401, demo credentials hint box (blue informational) listing the three demo users.
DashboardPage (Q4c): KPI cards (Incidentes activos big number with tabular-nums), Incidentes por nivel de riesgo (RiskBadges + counts), Incidentes por sector afectado (list/bars). Skeletons while loading; ErrorState with retry button on failure.
IncidentesPage (Q4c):

    IncidentForm: selects for tipo and activo crítico (loaded from API), selects 1–5 for probabilidad/impacto, textarea descripción (required, min 10 chars). Live computed risk preview badge (Vista previa del riesgo: 12 – Alto) using the SAME thresholds. Submit "Guardar incidente" → loading "Guardando...", disabled to prevent duplicates; success toast blue; inline field errors red.
    IncidentFilters: three selects (Tipo, Estado, Nivel de riesgo) with Todos option; filtering shows spinner/skeleton; result count label.
    IncidentTable: columns ID, Fecha, Tipo, Sector, Prob., Impacto, Riesgo (RiskBadge), Estado, Acciones (Decisión, Eliminar with confirm modal). Mobile: stacked cards or horizontal scroll container.

MatrizPage (Q4c): 5×5 grid, rows Probability 5→1, columns Impact 1→5. Each cell shows the score and chips #id of incidents located there (tooltip: tipo + estado). Cell background by cell score: ≤4 neutral, 5–9 orange-50, 10–14 orange-50 stronger border, ≥15 red-50. Legend with RiskBadges. Mobile: horizontal scroll wrapper, no page overflow.
DecisionesPage (Q4c): incident selector (from list or query param). Left: incident detail + system recommendation (accion_recomendada highlighted + full acciones list). Right (Comandante only): DecisionForm with select Decisión final (options: Aprobar recomendación, Aprobar con modificaciones, Rechazar recomendación, Escalar a autoridad, Comunicar a la población) + Justificación textarea (required, min 20 chars, character counter, Spanish error 'La justificación debe tener al menos 20 caracteres.'). Below: DecisionHistory table (fecha, usuario, acción recomendada, decisión final, justificación).
ActivosPage: table + CRUD modal form (sector select with the 5 exact sectors, nombre required, descripción). Delete blocked with Spanish error toast when FK-referenced (400 from API).
BitacoraPage (Q4c): table Fecha y hora, Usuario, Acción, Detalle; newest first; refresh button; EmptyState 'Aún no hay registros en la bitácora.'.
UsuariosPage (Admin): CRUD with role select; password field on create (min 8 chars); never display hashes.
7.4 Design system (Q6a/c — adopted & adapted from the UI/UX specialist mandate)
Semantic tokens (styles/tokens.css):
Token
	
Hex
	
Meaning
--blue-700
	
#1D4ED8
	
primary buttons, active nav, links
--blue-600
	
#2563EB
	
headers, info icons, success toasts
--blue-50
	
#EFF6FF
	
informational surfaces/banners
--red-600
	
#DC2626
	
Crítico (15–25), errors, destructive
--red-700
	
#B91C1C
	
error text/borders emphasis
--red-50
	
#FEF2F2
	
error surfaces, critical matrix cells
--orange-600
	
#EA580C
	
Alto (10–14), warnings
--orange-700
	
#C2410C
	
warning text emphasis
--orange-50
	
#FFF7ED
	
warning surfaces, Medio (5–9) cells
neutrals
	
slate-900 #0F172A text, slate-600 #475569 secondary, slate-200 #E2E8F0 borders, slate-50 #F8FAFC app background, white cards
	
RiskBadge mapping (color + text + icon, never color alone):
Bajo → neutral slate badge + Info icon · Medio → orange-50/orange-700 + AlertTriangle · Alto → orange-600 solid + AlertTriangle · Crítico → red-600 solid + ShieldAlert.
Typography: Inter (or system sans stack), page title 24–28px semibold, section headers 16–18px, body 14–16px, KPI numbers 32px+ with font-variant-numeric: tabular-nums. WCAG AA contrast.
Icons: lucide-react, always paired with text labels: LayoutDashboard, ShieldAlert, Grid3x3, Scale (decisiones), ScrollText (bitácora), Server (activos), Users, LogOut, Menu, X, AlertTriangle, Info, Loader2.
Uniform components: one Button (variants: primary-blue, danger-red, warning-orange, ghost), one Card, one Input/Select/Textarea style (focus ring blue, error ring red + message), one Table style, one Modal, one Badge family. Identical across every page.
7.5 Responsive (Q6b)

    Desktop ≥1024px: fixed sidebar + content grid (KPIs 3-col, forms 2-col).
    Tablet: 2-col KPIs, collapsible sidebar.
    Mobile ≤640px: hamburger → slide-in drawer (blue active items, overlay, close X), 1-col cards, tables become stacked cards or scroll containers, risk matrix scrolls horizontally inside its own wrapper. Zero horizontal page overflow at 360px. Touch targets ≥44px.

7.6 Feedback & validation (Q6d)

    Inline validation on blur/change AND submit; Spanish messages (required, 1–5 ranges, min lengths).
    Toasts (react-hot-toast, custom styled): success = blue informational ('Incidente registrado correctamente.', 'Decisión registrada correctamente.', 'Sesión iniciada.'), error = red (server error message), warning = orange (pending decisions, cautions). Dismissible.
    Loading: skeletons for dashboard/tables, Spinner + "Cargando..." for fetches, buttons show "Guardando..." / "Iniciando sesión..." and are disabled during submission (no duplicate POSTs).
    Every fetch has guarded loading / empty / error states with retry.

7.7 COMMON ERRORS CHECKLIST (mandatory — replaces the placeholder)
The implementation must explicitly prevent ALL of:

    Hardcoded localhost in any source file.
    Unstyled raw HTML inputs/selects/textareas.
    Any English UI string or missing Spanish translation.
    Broken mobile layout / horizontal overflow at 360px.
    Silent failed API calls (every error surfaces a Spanish toast/banner).
    Unguarded empty/loading/error states.
    Duplicate form submissions.
    Color-only meaning (no text/icon).
    Missing 401 handling (must redirect to login + toast).
    Plaintext passwords or fake bcrypt hashes in seed.
    Using MySQL root from the app.
    Trusting client-sent risk values or user identity headers.
    Menu items visible to unauthorized roles.
    Console errors/warnings in normal flows.

8. NETWORK & VM DEPLOYMENT — QUESTIONS 3 & 5
VM (Q3 context, document in README): Ubuntu 24.04 LTS, ≥4 GB RAM / 2 vCPU / 30 GB disk, hostname satd-<apellido>, bridge adapter, ip a to get IP, install Node LTS + npm + MySQL 8 + Git, ufw allow only: 22 (SSH), 5173 (frontend dev) or 80 (Nginx prod), 3000 (backend).
Run order (README must document):

mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
mysql -u root -p < database/create_app_user.sql
cd backend  && npm install && npm run dev     # binds 0.0.0.0:3000
cd frontend && npm install && npm run dev     # vite --host 0.0.0.0:5173

9. ACCEPTANCE CHECKLIST (verify before finishing)
Q4a: schema.sql creates the 6 tables with PK/FK ✔ · seed.sql has ≥10 incidents covering all 5 types ✔ · app connects as satd_app, not root ✔.
Q4b: routes/controllers/services/models separation ✔ · .env config ✔ · full CRUD incidentes + activos ✔ · server-side risk = P×I with 4 classifications ✔ · recommendation engine per type+level ✔ · every decision and user action in bitácora ✔ · correct 400/401/403/404/409/500 ✔.
Q4c: dashboard (activos, por riesgo, por sector) ✔ · incident form + filters (tipo/estado/riesgo) ✔ · visual 5×5 matrix locating incidents ✔ · decision panel showing recommendation + final decision + justification ✔ · bitácora view (fecha, hora, usuario, acción) ✔.
Q5: backend on 0.0.0.0 ✔ · frontend via VM IP (--host) ✔ · CORS + API URL via env, zero localhost in code ✔ · works from another LAN device ✔.
Q6: consistent blue/red/orange semantics ✔ · responsive desktop+mobile ✔ · legible typography, icons, uniform components ✔ · validation + success/error messages + loading indicators ✔.
Q7: login screen with validation + wrong-credentials message ✔ · bcrypt hashes ✔ · JWT, 401 without valid token ✔ · protected React routes, role menu, logout ✔.
10. DEFENSE EXPLAINABILITY NOTES (include as README section)
The student must be able to explain:

    Auth flow: login → bcrypt.compare → JWT sign → Authorization header → requireAuth (401) → requireRole (403) → role-based menu.
    Decision flow: incident registered → server computes P×I → classification → recommendation engine (type rules + escalation) → Comandante decision + justification → state transition → bitácora audit.
    Network flow: env vars → 0.0.0.0 bind → CORS origin → Vite host → LAN access via VM IP.
    Where each exam requirement lives in the code (map from Section 9).

11. FINAL DELIVERABLES THE AGENT MUST OUTPUT

    Complete repository exactly as Section 4 (every file, runnable).
    README.md (Spanish): setup, demo credentials, VM/network instructions, defense notes.
    Both workspaces build cleanly (npm run build).
    A short completion summary mapping the implementation to 4a–4c, 5a–5d, 6a–6d, 7a–7d and confirming each item of the Section 7.7 checklist was addressed.