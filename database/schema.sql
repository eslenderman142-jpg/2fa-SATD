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
