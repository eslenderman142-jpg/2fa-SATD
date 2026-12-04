import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../db';

export interface RoleRow extends RowDataPacket {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface UserWithRoleRow extends RowDataPacket {
  id: number;
  nombre_completo: string;
  username: string;
  password_hash: string;
  rol_id: number;
  rol_nombre: string;
  creado_en: string;
}

export interface PublicUserRow extends RowDataPacket {
  id: number;
  nombre_completo: string;
  username: string;
  rol_id: number;
  rol_nombre: string;
  creado_en: string;
}

export interface AssetRow extends RowDataPacket {
  id: number;
  sector: 'Energía' | 'Banca' | 'Telecomunicaciones' | 'Hidrocarburos' | 'Salud';
  nombre: string;
  descripcion: string;
  estado: string;
  creado_en: string;
}

export interface IncidentRow extends RowDataPacket {
  id: number;
  tipo: string;
  activo_critico_id: number;
  activo_nombre: string;
  sector: 'Energía' | 'Banca' | 'Telecomunicaciones' | 'Hidrocarburos' | 'Salud';
  descripcion: string;
  probabilidad: number;
  impacto: number;
  nivel_riesgo: number;
  clasificacion_riesgo: 'Bajo' | 'Medio' | 'Alto' | 'Crítico';
  estado: 'Registrado' | 'En Mitigación' | 'Resuelto';
  fecha_registro: string;
}

export interface DecisionRow extends RowDataPacket {
  id: number;
  incidente_id: number;
  usuario_id: number;
  usuario_nombre: string;
  accion_recomendada: string;
  decision_final: string;
  justificacion: string;
  fecha_decision: string;
}

export interface BitacoraRow extends RowDataPacket {
  id: number;
  usuario_id: number | null;
  incidente_id: number | null;
  username: string | null;
  accion: string;
  detalle: string;
  fecha_hora: string;
}

export interface CountRow extends RowDataPacket {
  total: number;
}

export interface RiskCountRow extends RowDataPacket {
  clasificacion_riesgo: string;
  total: number;
}

export interface SectorCountRow extends RowDataPacket {
  sector: string;
  total: number;
}

export const RoleModel = {
  async findAll(): Promise<RoleRow[]> {
    const [rows] = await pool.query<RoleRow[]>('SELECT id, nombre, descripcion FROM roles ORDER BY id ASC');
    return rows;
  },

  async findById(id: number): Promise<RoleRow | null> {
    const [rows] = await pool.query<RoleRow[]>('SELECT id, nombre, descripcion FROM roles WHERE id = ?', [id]);
    return rows[0] ?? null;
  },
};

export const UserModel = {
  async findByUsernameWithRole(username: string): Promise<UserWithRoleRow | null> {
    const [rows] = await pool.query<UserWithRoleRow[]>(
      `SELECT u.id, u.nombre_completo, u.username, u.password_hash, u.rol_id, r.nombre AS rol_nombre, u.creado_en
       FROM usuarios u
       INNER JOIN roles r ON r.id = u.rol_id
       WHERE u.username = ?
       LIMIT 1`,
      [username],
    );
    return rows[0] ?? null;
  },

  async findByIdWithRole(id: number): Promise<PublicUserRow | null> {
    const [rows] = await pool.query<PublicUserRow[]>(
      `SELECT u.id, u.nombre_completo, u.username, u.rol_id, r.nombre AS rol_nombre, u.creado_en
       FROM usuarios u
       INNER JOIN roles r ON r.id = u.rol_id
       WHERE u.id = ?
       LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  },

  async findAllWithRole(): Promise<PublicUserRow[]> {
    const [rows] = await pool.query<PublicUserRow[]>(
      `SELECT u.id, u.nombre_completo, u.username, u.rol_id, r.nombre AS rol_nombre, u.creado_en
       FROM usuarios u
       INNER JOIN roles r ON r.id = u.rol_id
       ORDER BY u.id ASC`,
    );
    return rows;
  },

  async create(data: {
    nombre_completo: string;
    username: string;
    password_hash: string;
    rol_id: number;
  }): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO usuarios (nombre_completo, username, password_hash, rol_id)
       VALUES (?, ?, ?, ?)`,
      [data.nombre_completo, data.username, data.password_hash, data.rol_id],
    );
    return result.insertId;
  },

  async update(
    id: number,
    data: {
      nombre_completo?: string;
      username?: string;
      password_hash?: string;
      rol_id?: number;
    },
  ): Promise<boolean> {
    const fields: string[] = [];
    const values: Array<string | number> = [];

    if (data.nombre_completo !== undefined) {
      fields.push('nombre_completo = ?');
      values.push(data.nombre_completo);
    }
    if (data.username !== undefined) {
      fields.push('username = ?');
      values.push(data.username);
    }
    if (data.password_hash !== undefined) {
      fields.push('password_hash = ?');
      values.push(data.password_hash);
    }
    if (data.rol_id !== undefined) {
      fields.push('rol_id = ?');
      values.push(data.rol_id);
    }

    if (fields.length === 0) {
      return false;
    }

    values.push(id);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`,
      values,
    );
    return result.affectedRows > 0;
  },

  async remove(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM usuarios WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

export const AssetModel = {
  async findAll(): Promise<AssetRow[]> {
    const [rows] = await pool.query<AssetRow[]>(
      `SELECT id, sector, nombre, descripcion, estado, creado_en
       FROM activos_criticos
       ORDER BY id ASC`,
    );
    return rows;
  },

  async findById(id: number): Promise<AssetRow | null> {
    const [rows] = await pool.query<AssetRow[]>(
      `SELECT id, sector, nombre, descripcion, estado, creado_en
       FROM activos_criticos
       WHERE id = ?
       LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  },

  async create(data: {
    sector: string;
    nombre: string;
    descripcion: string;
    estado: string;
  }): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO activos_criticos (sector, nombre, descripcion, estado)
       VALUES (?, ?, ?, ?)`,
      [data.sector, data.nombre, data.descripcion, data.estado],
    );
    return result.insertId;
  },

  async update(
    id: number,
    data: {
      sector?: string;
      nombre?: string;
      descripcion?: string;
      estado?: string;
    },
  ): Promise<boolean> {
    const fields: string[] = [];
    const values: string[] = [];

    if (data.sector !== undefined) {
      fields.push('sector = ?');
      values.push(data.sector);
    }
    if (data.nombre !== undefined) {
      fields.push('nombre = ?');
      values.push(data.nombre);
    }
    if (data.descripcion !== undefined) {
      fields.push('descripcion = ?');
      values.push(data.descripcion);
    }
    if (data.estado !== undefined) {
      fields.push('estado = ?');
      values.push(data.estado);
    }

    if (fields.length === 0) {
      return false;
    }

    values.push(String(id));
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE activos_criticos SET ${fields.join(', ')} WHERE id = ?`,
      values,
    );
    return result.affectedRows > 0;
  },

  async countAssociatedIncidents(id: number): Promise<number> {
    const [rows] = await pool.query<CountRow[]>(
      'SELECT COUNT(*) AS total FROM incidentes WHERE activo_critico_id = ?',
      [id],
    );
    return Number(rows[0]?.total ?? 0);
  },

  async remove(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM activos_criticos WHERE id = ?',
      [id],
    );
    return result.affectedRows > 0;
  },
};

export const IncidentModel = {
  async findAll(filters: {
    tipo?: string;
    estado?: string;
    clasificacion_riesgo?: string;
  }): Promise<IncidentRow[]> {
    const conditions: string[] = [];
    const params: string[] = [];

    if (filters.tipo) {
      conditions.push('i.tipo = ?');
      params.push(filters.tipo);
    }
    if (filters.estado) {
      conditions.push('i.estado = ?');
      params.push(filters.estado);
    }
    if (filters.clasificacion_riesgo) {
      conditions.push('i.clasificacion_riesgo = ?');
      params.push(filters.clasificacion_riesgo);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query<IncidentRow[]>(
      `SELECT i.id, i.tipo, i.activo_critico_id, a.nombre AS activo_nombre, a.sector,
              i.descripcion, i.probabilidad, i.impacto, i.nivel_riesgo,
              i.clasificacion_riesgo, i.estado, i.fecha_registro
       FROM incidentes i
       INNER JOIN activos_criticos a ON a.id = i.activo_critico_id
       ${whereClause}
       ORDER BY i.nivel_riesgo DESC, i.fecha_registro DESC, i.id DESC`,
      params,
    );
    return rows;
  },

  async findById(id: number): Promise<IncidentRow | null> {
    const [rows] = await pool.query<IncidentRow[]>(
      `SELECT i.id, i.tipo, i.activo_critico_id, a.nombre AS activo_nombre, a.sector,
              i.descripcion, i.probabilidad, i.impacto, i.nivel_riesgo,
              i.clasificacion_riesgo, i.estado, i.fecha_registro
       FROM incidentes i
       INNER JOIN activos_criticos a ON a.id = i.activo_critico_id
       WHERE i.id = ?
       LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  },

  async create(data: {
    tipo: string;
    activo_critico_id: number;
    descripcion: string;
    probabilidad: number;
    impacto: number;
    nivel_riesgo: number;
    clasificacion_riesgo: string;
    estado: string;
  }): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO incidentes
         (tipo, activo_critico_id, descripcion, probabilidad, impacto, nivel_riesgo, clasificacion_riesgo, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.tipo,
        data.activo_critico_id,
        data.descripcion,
        data.probabilidad,
        data.impacto,
        data.nivel_riesgo,
        data.clasificacion_riesgo,
        data.estado,
      ],
    );
    return result.insertId;
  },

  async update(
    id: number,
    data: {
      tipo?: string;
      activo_critico_id?: number;
      descripcion?: string;
      probabilidad?: number;
      impacto?: number;
      nivel_riesgo?: number;
      clasificacion_riesgo?: string;
      estado?: string;
    },
  ): Promise<boolean> {
    const fields: string[] = [];
    const values: Array<string | number> = [];

    if (data.tipo !== undefined) {
      fields.push('tipo = ?');
      values.push(data.tipo);
    }
    if (data.activo_critico_id !== undefined) {
      fields.push('activo_critico_id = ?');
      values.push(data.activo_critico_id);
    }
    if (data.descripcion !== undefined) {
      fields.push('descripcion = ?');
      values.push(data.descripcion);
    }
    if (data.probabilidad !== undefined) {
      fields.push('probabilidad = ?');
      values.push(data.probabilidad);
    }
    if (data.impacto !== undefined) {
      fields.push('impacto = ?');
      values.push(data.impacto);
    }
    if (data.nivel_riesgo !== undefined) {
      fields.push('nivel_riesgo = ?');
      values.push(data.nivel_riesgo);
    }
    if (data.clasificacion_riesgo !== undefined) {
      fields.push('clasificacion_riesgo = ?');
      values.push(data.clasificacion_riesgo);
    }
    if (data.estado !== undefined) {
      fields.push('estado = ?');
      values.push(data.estado);
    }

    if (fields.length === 0) {
      return false;
    }

    values.push(id);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE incidentes SET ${fields.join(', ')} WHERE id = ?`,
      values,
    );
    return result.affectedRows > 0;
  },

  async remove(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM incidentes WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

export const DecisionModel = {
  async findByIncidentId(incidenteId: number): Promise<DecisionRow[]> {
    const [rows] = await pool.query<DecisionRow[]>(
      `SELECT d.id, d.incidente_id, d.usuario_id, u.nombre_completo AS usuario_nombre,
              d.accion_recomendada, d.decision_final, d.justificacion, d.fecha_decision
       FROM decisiones d
       INNER JOIN usuarios u ON u.id = d.usuario_id
       WHERE d.incidente_id = ?
       ORDER BY d.fecha_decision DESC, d.id DESC`,
      [incidenteId],
    );
    return rows;
  },

  async create(data: {
    incidente_id: number;
    usuario_id: number;
    accion_recomendada: string;
    decision_final: string;
    justificacion: string;
  }): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO decisiones (incidente_id, usuario_id, accion_recomendada, decision_final, justificacion)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.incidente_id,
        data.usuario_id,
        data.accion_recomendada,
        data.decision_final,
        data.justificacion,
      ],
    );
    return result.insertId;
  },
};

export const BitacoraModel = {
  async findRecent(limit: number): Promise<BitacoraRow[]> {
    const [rows] = await pool.query<BitacoraRow[]>(
      `SELECT b.id, b.usuario_id, b.incidente_id,
              COALESCE(u.username, 'Sistema') AS username,
              b.accion, b.detalle, b.fecha_hora
       FROM bitacora b
       LEFT JOIN usuarios u ON u.id = b.usuario_id
       ORDER BY b.fecha_hora DESC, b.id DESC
       LIMIT ?`,
      [limit],
    );
    return rows;
  },

  async create(data: {
    usuario_id: number | null;
    incidente_id?: number | null;
    accion: string;
    detalle: string;
  }): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO bitacora (usuario_id, incidente_id, accion, detalle)
       VALUES (?, ?, ?, ?)`,
      [data.usuario_id, data.incidente_id ?? null, data.accion, data.detalle],
    );
    return result.insertId;
  },
};

export const DashboardModel = {
  async countActiveIncidents(): Promise<number> {
    const [rows] = await pool.query<CountRow[]>(
      `SELECT COUNT(*) AS total FROM incidentes WHERE estado <> 'Resuelto'`,
    );
    return Number(rows[0]?.total ?? 0);
  },

  async countByRisk(): Promise<RiskCountRow[]> {
    const [rows] = await pool.query<RiskCountRow[]>(
      `SELECT clasificacion_riesgo, COUNT(*) AS total
       FROM incidentes
       GROUP BY clasificacion_riesgo`,
    );
    return rows;
  },

  async countBySector(): Promise<SectorCountRow[]> {
    const [rows] = await pool.query<SectorCountRow[]>(
      `SELECT a.sector, COUNT(i.id) AS total
       FROM activos_criticos a
       LEFT JOIN incidentes i ON i.activo_critico_id = a.id
       GROUP BY a.sector
       ORDER BY total DESC, a.sector ASC`,
    );
    return rows;
  },
};
