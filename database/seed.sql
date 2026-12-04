USE satd_db;

INSERT INTO roles (id, nombre, descripcion) VALUES
  (1, 'Administrador', 'Gestiona usuarios, roles y configuración del sistema.'),
  (2, 'Analista', 'Registra y evalúa incidentes de ciberseguridad.'),
  (3, 'Comandante', 'Toma decisiones finales y autoriza acciones.');

INSERT INTO usuarios (id, nombre_completo, username, password_hash, rol_id) VALUES
  (1, 'Administrador SATD', 'admin', '$2a$10$RA8kzEorEpWUTdZHcTnobuXVdUrZCn8.m2cu2V3/b1v5levKdAvni', 1),
  (2, 'Analista de Ciberseguridad', 'analista', '$2a$10$usoAJQ3vynIMDW/5f2RbY.0YkkXJZSQL28Pyfx4fInUrX8Te8xJDy', 2),
  (3, 'Comandante de Crisis', 'comandante', '$2a$10$/JIrEcGrlQHpsUZ9HGfue.Kevk3V1v7ErmppgLBRLlva3ekP08/hG', 3);

INSERT INTO activos_criticos (id, sector, nombre, descripcion, estado) VALUES
  (1, 'Energía', 'Red Eléctrica Nacional', 'Sistema de distribución eléctrica nacional.', 'Activo'),
  (2, 'Banca', 'Banca Digital Estatal', 'Plataforma de banca en línea y pagos.', 'Activo'),
  (3, 'Telecomunicaciones', 'Portal del Estado', 'Portales públicos y servicios digitales.', 'Activo'),
  (4, 'Hidrocarburos', 'SCADA Hidrocarburos', 'Sistema de control industrial de hidrocarburos.', 'Activo'),
  (5, 'Salud', 'Red Hospitalaria', 'Sistemas de información hospitalaria.', 'Activo');

INSERT INTO incidentes (
  id, tipo, activo_critico_id, descripcion, probabilidad, impacto, nivel_riesgo, clasificacion_riesgo, estado
) VALUES
  (1, 'ransomware', 1, 'Ransomware en servidores de distribución eléctrica nacional con cifrado de nodos regionales.', 5, 5, 25, 'Crítico', 'Registrado'),
  (2, 'DDoS', 2, 'Ataque DDoS volumétrico contra la plataforma de banca en línea y pasarela de pagos estatal.', 4, 4, 16, 'Crítico', 'En Mitigación'),
  (3, 'phishing', 3, 'Campaña de phishing dirigida a funcionarios con enlaces falsos al Portal del Estado.', 3, 2, 6, 'Medio', 'Registrado'),
  (4, 'intrusión SCADA', 4, 'Acceso anómalo detectado en controladores industriales SCADA de estaciones de hidrocarburos.', 5, 4, 20, 'Crítico', 'Registrado'),
  (5, 'desinformación', 5, 'Difusión coordinada en redes sociales de mensajes falsos sobre colapso en la red hospitalaria.', 2, 3, 6, 'Medio', 'Registrado'),
  (6, 'ransomware', 2, 'Infección por ransomware en estaciones internas de respaldo operativo de Banca Digital Estatal.', 4, 3, 12, 'Alto', 'En Mitigación'),
  (7, 'DDoS', 3, 'Saturación de tráfico HTTP en portales públicos de trámites ciudadanos del Estado.', 3, 3, 9, 'Medio', 'Registrado'),
  (8, 'intrusión SCADA', 1, 'Intento de manipulación de telemetría SCADA en subestaciones de transmisión eléctrica.', 4, 5, 20, 'Crítico', 'Registrado'),
  (9, 'phishing', 5, 'Correos fraudulentos suplantando soporte técnico para capturar credenciales de la Red Hospitalaria.', 2, 2, 4, 'Bajo', 'Resuelto'),
  (10, 'desinformación', 2, 'Rumores falsos sobre suspensión permanente de transferencias en la banca estatal.', 3, 2, 6, 'Medio', 'Registrado');

INSERT INTO decisiones (
  id, incidente_id, usuario_id, accion_recomendada, decision_final, justificacion
) VALUES
  (1, 1, 3, 'Aislar la red del activo afectado', 'Aprobar recomendación', 'Se autoriza el aislamiento inmediato de los segmentos afectados de la Red Eléctrica Nacional y la activación de respaldos limpios.'),
  (2, 2, 3, 'Activar mitigación de tráfico', 'Aprobar con modificaciones', 'Se ordena activar mitigación DDoS junto con el proveedor de internet y emitir comunicado oficial a usuarios de la banca digital.');

INSERT INTO bitacora (usuario_id, incidente_id, accion, detalle) VALUES
  (2, 1, 'INCIDENTE_CREADO', 'Incidente #1 (ransomware) registrado en Red Eléctrica Nacional con riesgo 25 (Crítico).'),
  (2, 2, 'INCIDENTE_CREADO', 'Incidente #2 (DDoS) registrado en Banca Digital Estatal con riesgo 16 (Crítico).'),
  (2, 4, 'INCIDENTE_CREADO', 'Incidente #4 (intrusión SCADA) registrado en SCADA Hidrocarburos con riesgo 20 (Crítico).'),
  (3, 1, 'DECISION_REGISTRADA', 'Decisión registrada sobre incidente #1: Aprobar recomendación.'),
  (3, 2, 'DECISION_REGISTRADA', 'Decisión registrada sobre incidente #2: Aprobar con modificaciones.');
