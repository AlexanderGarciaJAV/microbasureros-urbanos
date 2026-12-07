const { pool } = require('../../config/database');

// Consultas de las acciones de limpieza (tabla accion_limpieza).
const SELECT_ACCION = `
  SELECT a.id_accion AS id, a.id_reporte AS reporteId, a.id_operario AS operarioId,
         CONCAT(o.nombre, ' ', o.apellido) AS autor,
         DATE_FORMAT(a.fecha_accion, '%Y-%m-%dT%H:%i:%s') AS fecha,
         a.resultado, a.descripcion
    FROM accion_limpieza a
    JOIN operario o ON o.id_operario = a.id_operario
    JOIN reporte r ON r.id_reporte = a.id_reporte`;

/**
 * Lista acciones, opcionalmente de un reporte o de los reportes de un ciudadano.
 * @param {object} filtros - reporteId, ciudadanoId
 */
async function listar({ reporteId, ciudadanoId } = {}) {
  const condiciones = [];
  const valores = [];
  if (reporteId) {
    condiciones.push('a.id_reporte = ?');
    valores.push(reporteId);
  }
  if (ciudadanoId) {
    condiciones.push('r.id_ciudadano = ?');
    valores.push(ciudadanoId);
  }
  const [filas] = await pool.query(
    `${SELECT_ACCION} ${condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : ''}
     ORDER BY a.fecha_accion, a.id_accion`,
    valores
  );
  return filas;
}

/** Operario de la última acción del reporte, o null si nadie lo ha atendido. */
async function operarioAsignado(reporteId, conexion = pool) {
  const [filas] = await conexion.query(
    `SELECT id_operario AS operarioId FROM accion_limpieza
      WHERE id_reporte = ? ORDER BY fecha_accion DESC, id_accion DESC LIMIT 1`,
    [reporteId]
  );
  return filas[0]?.operarioId ?? null;
}

/** Inserta la acción con la fecha y hora del servidor. */
async function crear({ reporteId, operarioId, resultado, descripcion }, conexion = pool) {
  const [resultadoInsert] = await conexion.query(
    `INSERT INTO accion_limpieza (fecha_accion, descripcion, resultado, id_reporte, id_operario)
     VALUES (NOW(), ?, ?, ?, ?)`,
    [descripcion, resultado, reporteId, operarioId]
  );
  return resultadoInsert.insertId;
}

/** Una acción por id. */
async function obtener(id, conexion = pool) {
  const [filas] = await conexion.query(`${SELECT_ACCION} WHERE a.id_accion = ?`, [id]);
  return filas[0] ?? null;
}

module.exports = { listar, operarioAsignado, crear, obtener };
