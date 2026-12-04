# SATD — Sistema de Apoyo a la Toma de Decisiones

Sistema web full-stack para el **Centro de Operaciones de Emergencia (COE)** ante una crisis de ciberseguridad a gran escala en Bolivia. Permite registrar incidentes, calcular automáticamente el nivel de riesgo (`Probabilidad × Impacto`), generar recomendaciones de mitigación, registrar decisiones formales con justificación y auditar toda la actividad en una bitácora.

---

## 1. Arquitectura y Estructura del Repositorio

```text
ProyectSATD/
├── database/
│   ├── schema.sql                # Esquema MySQL 8 (6 tablas con PK, FK y CHECK)
│   ├── seed.sql                  # Datos iniciales (roles, usuarios, activos, 10 incidentes, decisiones, bitácora)
│   ├── create_app_user.sql       # Usuario dedicado MySQL satd_app (sin privilegios de root)
│   └── generate-seed-hashes.ts   # Script para generar hashes bcrypt (costo 10)
├── backend/                      # API REST Node.js + Express + TypeScript
│   └── src/
│       ├── index.ts              # Bootstrap (0.0.0.0, CORS desde env)
│       ├── config.ts             # Validación estricta de variables de entorno
│       ├── db.ts                 # Pool mysql2/promise
│       ├── http.ts               # HttpError, asyncHandler, errorHandler
│       ├── middleware/           # requireAuth (JWT -> 401), requireRole (403)
│       ├── models/               # Consultas SQL parametrizadas
│       ├── services/             # Lógica de negocio (riesgo, recomendaciones, decisiones, bitácora)
│       ├── controllers/          # Validación HTTP y extracción de req.user
│       └── routes/               # Rutas montadas bajo /api
└── frontend/                     # SPA React 18 + TypeScript + Vite 5
    └── src/
        ├── styles/               # tokens.css (paleta azul/rojo/naranja) y global.css
        ├── lib/                  # api.ts (cliente fetch con VITE_API_URL) y validators.ts
        ├── context/              # AuthContext.tsx (token JWT, usuario y rol)
        ├── components/           # layout, ui, guards, incidents, risk, decisions, audit
        └── pages/                # Login, Dashboard, Incidentes, Matriz, Decisiones, Activos, Bitácora, Usuarios
```

---

## 2. Credenciales de Demostración

| Rol | Usuario | Contraseña | Permisos principales |
|-----|---------|------------|----------------------|
| **Administrador** | `admin` | `Admin123!` | Gestión completa de usuarios, activos críticos, incidentes y bitácora |
| **Analista** | `analista` | `Analista123!` | Registro/edición de incidentes, consulta de recomendaciones y edición de activos |
| **Comandante** | `comandante` | `Comandante123!` | Visualización de dashboard, matriz, bitácora y registro de decisiones finales |

> Las contraseñas se almacenan únicamente como hashes **bcrypt** (costo 10) generados con `bcryptjs`.

---

## 3. Instalación y Ejecución Local / VM Ubuntu 24.04 LTS

### Requisitos de la Máquina Virtual (Pregunta 3)
- **Sistema operativo:** Ubuntu 24.04 LTS (VirtualBox / VMware)
- **Recursos mínimos:** ≥ 4 GB RAM, 2 vCPU, 30 GB disco
- **Red:** Adaptador en modo **Puente (Bridge)**; obtener IP local con `ip a`
- **Hostname sugerido:** `satd-<apellido>`
- **Software requerido:** Node.js LTS, npm, MySQL Server 8, Git
- **Firewall (`ufw`):** Permitir únicamente los puertos necesarios:
  ```bash
  sudo ufw allow 22/tcp     # SSH
  sudo ufw allow 3000/tcp   # Backend API
  sudo ufw allow 5173/tcp   # Frontend Vite dev (o 80/tcp con Nginx)
  sudo ufw enable
  ```

### Orden de ejecución

1. **Crear base de datos, datos semilla y usuario dedicado de aplicación (`satd_app`):**
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/seed.sql
   mysql -u root -p < database/create_app_user.sql
   ```

2. **Configurar variables de entorno:**
   - En `backend/.env`, ajuste `DB_HOST` y `CORS_ORIGIN=http://<IP_DE_LA_VM>:5173` (ver `backend/.env.example`).
   - En `frontend/.env`, ajuste `VITE_API_URL=http://<IP_DE_LA_VM>:3000/api` (ver `frontend/.env.example`).

3. **Instalar dependencias e iniciar el backend (`0.0.0.0:3000`):**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. **Instalar dependencias e iniciar el frontend (`--host 0.0.0.0:5173`):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Acceso desde otro dispositivo en la red local (LAN):**
   Abra `http://<IP_DE_LA_VM>:5173` en el navegador de cualquier equipo conectado a la misma red.

---

## 4. Notas para Defensa del Proyecto

### Flujo de Autenticación y Autorización
1. El usuario envía `username` y `password` a `POST /api/auth/login`.
2. `auth.service.ts` verifica la contraseña contra `password_hash` con `bcrypt.compare`.
   - Si falla, registra `LOGIN_FALLIDO` en `bitacora` y responde `401`.
   - Si coincide, firma un JWT (`{ sub, username, rol }`), registra `LOGIN_EXITOSO` y devuelve el token.
3. El frontend almacena el token en `AuthContext` (`localStorage`) y lo envía en cada petición como `Authorization: Bearer <token>`.
4. En el backend, `requireAuth` valida el token (`401` si falta o expiró) y `requireRole(...roles)` verifica el rol (`403` si no está autorizado).
5. En el frontend, `ProtectedRoute`, `RoleGate` y `RoleMenu` ocultan opciones no permitidas según el rol autenticado.

### Flujo de Decisión y Evaluación de Riesgo
1. El **Analista** o **Administrador** registra un incidente desde `/incidentes` (`POST /api/incidentes`).
2. `riesgo.service.ts` calcula en el servidor `nivel_riesgo = probabilidad * impacto` y clasifica en **Bajo (1–4)**, **Medio (5–9)**, **Alto (10–14)** o **Crítico (15–25)**. Nunca se confía en cálculos del cliente.
3. `recomendaciones.service.ts` genera las acciones base según el tipo de ataque (`ransomware`, `DDoS`, `phishing`, `intrusión SCADA`, `desinformación`) y añade escalamiento (`Escalar a la autoridad competente` para Alto/Crítico; `Comunicar a la población` para Crítico).
4. El **Comandante** revisa el incidente y la recomendación en `/decisiones`, selecciona la `decision_final` y redacta una `justificacion` (mínimo 20 caracteres).
5. `decisiones.service.ts` guarda la decisión, cambia el estado del incidente a `En Mitigación` (si no estaba `Resuelto`) y registra `DECISION_REGISTRADA` en `bitacora`.

### Flujo de Red (VM y LAN)
- El backend escucha en `HOST=0.0.0.0` (`backend/src/index.ts`) y habilita CORS usando `CORS_ORIGIN` desde `.env`.
- Vite ejecuta `vite --host 0.0.0.0` para exponer el puerto `5173` en la interfaz de red de la VM.
- `frontend/src/lib/api.ts` lee exclusivamente `import.meta.env.VITE_API_URL` (sin valores `localhost` codificados), permitiendo operar desde cualquier dispositivo en la LAN apuntando a la IP de la VM.

### Mapa de Requisitos en el Código
- **4a (Base de datos):** `database/schema.sql`, `database/seed.sql`, `database/create_app_user.sql`.
- **4b (Backend modular):** `backend/src/routes/index.ts`, `controllers/index.ts`, `services/*.service.ts`, `models/index.ts`.
- **4c (Vistas principales):** `DashboardPage.tsx`, `IncidentesPage.tsx`, `MatrizPage.tsx`, `DecisionesPage.tsx`, `BitacoraPage.tsx`, `ActivosPage.tsx`.
- **5a–5d (Red/CORS/Env):** `backend/src/config.ts`, `backend/src/index.ts`, `frontend/vite.config.ts`, `frontend/src/lib/api.ts`.
- **6a–6d (UI/UX y validación):** `frontend/src/styles/tokens.css`, `global.css`, `components/ui/*`, `lib/validators.ts`.
- **7a–7d (Seguridad y RBAC):** `LoginPage.tsx`, `middleware/auth.ts`, `middleware/roles.ts`, `ProtectedRoute.tsx`, `RoleGate.tsx`, `RoleMenu.tsx`.
