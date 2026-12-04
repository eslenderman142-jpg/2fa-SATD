# ANÁLISIS DEL SISTEMA — SATD (Sistema de Apoyo a la Toma de Decisiones)

> **Proyecto:** Sistema de Apoyo a la Toma de Decisiones (SATD)
> **Escenario:** Guerra Cibernética en Bolivia
> **Centro de Operaciones de Emergencia (COE)**
> **Carrera:** Innovacion Digital E Inteligencia Artificial
> **Periodo:** 2/2026

---

## a) Problema y objetivos

### Situación de crisis

Bolivia está atravesando una ola de ataques derivados de una **guerra cibernética** de gran escala:

- Un **ransomware** ha paralizado parte del sistema de distribución eléctrica a nivel nacional.
- Ataques de **denegación de servicio (DDoS)** han dejado sin servicio a la banca en línea y a portales del Estado.
- Se han detectado **intrusiones en sistemas de control industrial (SCADA)** del sector de hidrocarburos.
- Circulan **campañas de desinformación** en redes sociales que generan pánico en la población.

El Centro de Operaciones de Emergencia (COE) necesita un **Sistema de Apoyo a la Toma de Decisiones (SATD)** que permita registrar los incidentes, evaluar su riesgo, priorizarlos y recomendar acciones, dejando constancia de cada decisión tomada.

### Objetivo General

Desarrollar e implementar un Sistema de Apoyo a la Toma de Decisiones (SATD) que permita al Centro de Operaciones de Emergencia registrar incidentes de ciberseguridad, evaluar su nivel de riesgo, priorizarlos y recomendar acciones de mitigación, garantizando el registro y trazabilidad de cada decisión tomada durante la crisis.

### Objetivos Específicos

1. **Centralizar el registro y monitoreo** de incidentes de ciberseguridad (ransomware, DDoS, phishing, intrusión SCADA, desinformación) que afectan sectores críticos del país (energía, banca, telecomunicaciones, hidrocarburos, salud).

2. **Automatizar el cálculo del nivel de riesgo** de cada incidente mediante una matriz de Probabilidad × Impacto (escala 1–5), clasificándolos en Bajo, Medio, Alto o Crítico.

3. **Proveer un motor de recomendaciones** que sugiera acciones de mitigación basadas en el tipo de ataque y nivel de riesgo (aislar red, activar respaldo, comunicar a la población, escalar a autoridad).

4. **Garantizar la trazabilidad** mediante el registro formal de cada decisión tomada con su justificación, usuario responsable y timestamp en una bitácora de auditoría.

---

## b) Usuarios y roles

El sistema cuenta con los siguientes actores y sus respectivos permisos:

| Rol | Descripción | Permisos |
|-----|-------------|----------|
| **Administrador de Sistemas** | Gestiona la plataforma y los usuarios del SATD. | CRUD de usuarios, asignación de roles, configuración de activos críticos, visualización completa de la bitácora del sistema. |
| **Analista de Ciberseguridad** | Registra y evalúa técnicamente los incidentes detectados. | Registro de incidentes, actualización de estado, evaluación de probabilidad e impacto, consulta de recomendaciones, actualización de activos críticos. |
| **Comandante de Crisis** | Toma las decisiones estratégicas y autoriza las acciones de respuesta. | Visualización del dashboard, revisión de incidentes priorizados (Alto/Crítico), registro de la decisión final con justificación, autorización de comunicaciones a la población. |

### Detalle de permisos por rol

- **Administrador:** Crear/editar/eliminar usuarios, asignar roles, gestionar activos críticos, ver bitácora completa.
- **Analista:** Crear incidentes, editar incidentes propios, calcular riesgo, ver recomendaciones, actualizar estado.
- **Comandante:** Ver todos los incidentes, tomar decisiones finales, registrar justificaciones, ver dashboard ejecutivo, consultar bitácora.

---

## c) Requisitos

### Requisitos Funcionales (10)

| # | Requisito |
|---|-----------|
| RF-01 | El sistema debe permitir el registro de incidentes especificando tipo (ransomware, DDoS, phishing, intrusión SCADA, desinformación), sector afectado, descripción y fecha/hora. |
| RF-02 | El sistema debe permitir el CRUD (Crear, Leer, Actualizar, Eliminar) de activos críticos (energía, banca, telecomunicaciones, hidrocarburos, salud). |
| RF-03 | El sistema debe calcular automáticamente el nivel de riesgo mediante la fórmula: **Riesgo = Probabilidad × Impacto** (escala 1–5). |
| RF-04 | El sistema debe clasificar el riesgo en cuatro niveles: **Bajo** (1-4), **Medio** (5-9), **Alto** (10-14) y **Crítico** (15-25). |
| RF-05 | El sistema debe generar recomendaciones de acciones según el tipo de ataque y nivel de riesgo (aislar red, activar respaldo, comunicar a la población, escalar a autoridad). |
| RF-06 | El sistema debe permitir al Comandante de Crisis registrar la decisión final y su justificación para cada incidente. |
| RF-07 | El sistema debe registrar cada acción del usuario y cada decisión tomada en una bitácora (log) con fecha, hora y usuario. |
| RF-08 | El sistema debe mostrar un dashboard con indicadores de incidentes activos, incidentes por nivel de riesgo y por sector afectado. |
| RF-09 | El sistema debe permitir filtrar el listado de incidentes por tipo, estado y nivel de riesgo. |
| RF-10 | El sistema debe validar credenciales de inicio de sesión y proteger las rutas según el rol del usuario (JWT). |

### Requisitos No Funcionales (5)

| # | Categoría | Requisito |
|---|-----------|-----------|
| RNF-01 | **Seguridad** | Las contraseñas deben almacenarse cifradas con bcrypt. La autenticación se maneja mediante tokens JWT. Las rutas del backend responden 401 si no hay token válido. |
| RNF-02 | **Disponibilidad** | El sistema debe estar operativo 24/7 dentro de la VM Ubuntu. El firewall (ufw) se configura para permitir solo los puertos necesarios (SSH, frontend y backend). |
| RNF-03 | **Usabilidad** | La interfaz debe ser responsiva, con paleta de colores coherente (azul para navegación, rojo para riesgo crítico, naranja para alertas), tipografía legible y retroalimentación clara en formularios. |
| RNF-04 | **Rendimiento** | La API REST debe responder a las peticiones CRUD y cálculos de riesgo en menos de 2 segundos bajo carga normal. |
| RNF-05 | **Portabilidad** | El sistema debe ejecutarse de manera aislada y reproducible dentro de una máquina virtual con Ubuntu 24.04 LTS, y ser accesible desde cualquier dispositivo en la red local mediante la IP de la VM. |

---

## d) Módulos y flujo de decisión

### Módulos del sistema

| Módulo | Función |
|--------|---------|
| **Autenticación y Autorización** | Maneja el login, generación de tokens JWT y control de acceso por roles. |
| **Gestión de Incidentes** | CRUD de incidentes y activos críticos con clasificación por tipo y sector. |
| **Evaluación de Riesgo** | Calcula la matriz de riesgo (Probabilidad × Impacto) y clasifica la severidad. |
| **Motor de Recomendaciones** | Sugiere acciones de mitigación basadas en reglas de negocio según tipo de ataque y nivel de riesgo. |
| **Decisiones y Bitácora** | Registra la decisión final del Comandante de Crisis y audita todas las acciones del sistema. |
| **Dashboard y Reportes** | Visualiza indicadores clave, matriz de riesgo y estado general de la crisis. |

### Flujo de decisión

El flujo del sistema sigue la siguiente secuencia lógica:

1. El **Analista de Ciberseguridad** registra un nuevo incidente en el sistema.
2. El sistema **calcula automáticamente** el nivel de riesgo (Probabilidad × Impacto).
3. El sistema **clasifica** el riesgo (Bajo, Medio, Alto, Crítico).
4. El **motor de recomendaciones** genera acciones sugeridas según el tipo de ataque y severidad.
5. El **Comandante de Crisis** revisa la recomendación en el panel de decisión.
6. El Comandante **toma la decisión final** y registra su justificación.
7. El sistema **actualiza la bitácora** con la acción, usuario, fecha y hora.
8. El incidente pasa a estado **"En Mitigación"** o **"Resuelto"**.

### Diagrama de flujo

```mermaid
flowchart TD
    A[Analista registra Incidente] --> B[Sistema calcula Probabilidad x Impacto]
    B --> C{Nivel de Riesgo?}
    C -->|Bajo / Medio| D[Motor sugiere acciones estándar]
    C -->|Alto / Crítico| E[Motor sugiere acciones críticas<br/>y alerta al Comandante]
    D --> F[Comandante revisa recomendación]
    E --> F
    F --> G[Comandante toma Decisión Final]
    G --> H[Sistema registra Decisión y Justificación]
    H --> I[Sistema actualiza Bitácora de Auditoría]
    I --> J[Incidente pasa a estado<br/>'En Mitigación' o 'Resuelto']

    style A fill:#0056b3,color:#fff
    style E fill:#d32f2f,color:#fff
    style G fill:#e65100,color:#fff
    style I fill:#2e7d32,color:#fff