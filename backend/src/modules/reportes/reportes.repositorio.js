const { pool } = require('../../config/database');

// Consultas SQL del módulo de reportes. Devuelven objetos con los nombres que usa el frontend.

// El operario que atiende el reporte es el de la última acción o, si no hay, el del último cambio.
const SELECT_REPORTE = `
  SELECT r.id_reporte AS id,
         CONCAT('REP-', LPAD(r.id_reporte, 3, '0')) AS codigo,
         r.descripcion,
         DATE_FORMAT(r.fecha_reporte, '%Y-%m-%d') AS fecha,
         CAST(r.latitud AS DOUBLE) AS latitud,
         CAST(r.longitud AS DOUBLE) AS longitud,
         r.id_ciudadano AS ciudadanoId,
         r.id_zona AS zonaId,
         r.id_categoria AS categoriaId,
         r.id_estado AS estadoId,
         (SELECT f.url_imagen FROM fotografia f
           WHERE f.id_reporte = r.id_reporte ORDER BY f.id_foto LIMIT 1) AS foto,
         COALESCE(
           (SELECT a.id_operario FROM accion_limpieza a
             WHERE a.id_reporte = r.id_reporte ORDER BY a.fecha_accion DESC, a.id_accion DESC LIMIT 1),
           (SELECT h.id_operario FROM historial_estado h
             WHERE h.id_reporte = r.id_reporte AND h.id_operario IS NOT NULL
             ORDER BY h.fecha_cambio DESC, h.id_historial DESC LIMIT 1)
         ) AS operarioId
    FROM reporte r`;

/**
 * Lista reportes con filtros opcionales. Los más recientes primero.
 * @param {object} filtros - ciudadanoId, estadoId, zonaId, categoriaId, buscar
 */
async function listar({ ciudadanoId, estadoId, zonaId, categoriaId, buscar } = {}) {
  const condiciones = [];
  const valores = [];
  const agregar = (sql, valor) => {
    condiciones.push(sql);
    valores.push(valor);
  };
  if (ciudadanoId) agregar('r.id_ciudadano = ?', ciudadanoId);
  if (estadoId) agregar('r.id_estado = ?', estadoId);
  if (zonaId) agregar('r.id_zona = ?', zonaId);
  if (categoriaId) agregar('r.id_categoria = ?', categoriaId);
  if (buscar) agregar('r.descripcion LIKE ?', `%${buscar}%`);
  const donde = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const [filas] = await pool.query(
    `${SELECT_REPORTE} ${donde} ORDER BY r.fecha_reporte DESC, r.id_reporte DESC`,
    valores
  );
  return filas;
}

/** Un reporte por id, o null. Acepta una conexión para usarlo dentro de una transacción. */
async function obtener(id, conexion = pool) {
  const [filas] = await conexion.query(`${SELECT_REPORTE} WHERE r.id_reporte = ?`, [id]);
  return filas[0] ?? null;
}

/** Bloquea la fila del reporte hasta el final de la transacción y devuelve su estado. */
async function bloquearEstado(id, conexion) {
  const [filas] = await conexion.query(
    'SELECT id_estado AS estadoId FROM reporte WHERE id_reporte = ? FOR UPDATE',
    [id]
  );
  return filas[0]?.estadoId ?? null;
}

/** Inserta el reporte, su fotografía y el primer registro del historial. */
async function crear(datos, conexion) {
  const [resultado] = await conexion.query(
    `INSERT INTO reporte (descripcion, latitud, longitud, id_ciudadano, id_zona, id_categoria, id_estado)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [
      datos.descripcion,
      datos.latitud,
      datos.longitud,
      datos.ciudadanoId,
      datos.zonaId,
      datos.categoriaId,
    ]
  );
  const id = resultado.insertId;
  if (datos.foto) {
    await conexion.query('INSERT INTO fotografia (url_imagen, id_reporte) VALUES (?, ?)', [
      datos.foto,
      id,
    ]);
  }
  await conexion.query(
    'INSERT INTO historial_estado (id_reporte, id_estado_anterior, id_estado_nuevo) VALUES (?, NULL, 1)',
    [id]
  );
  return id;
}

/** Cambia el estado y deja el registro en el historial con su autor. */
async function cambiarEstado({ id, anterior, nuevo, operarioId, administradorId }, conexion) {
  await conexion.query('UPDATE reporte SET id_estado = ? WHERE id_reporte = ?', [nuevo, id]);
  await conexion.query(
    `INSERT INTO historial_estado (id_reporte, id_estado_anterior, id_estado_nuevo, id_operario, id_admin)
     VALUES (?, ?, ?, ?, ?)`,
    [id, anterior, nuevo, operarioId ?? null, administradorId ?? null]
  );
}

/** Cuenta las acciones de limpieza que sí retiraron residuos. */
async function contarLimpiezas(id, conexion = pool) {
  const [[{ total }]] = await conexion.query(
    "SELECT COUNT(*) AS total FROM accion_limpieza WHERE id_reporte = ? AND resultado <> 'Sin_accion'",
    [id]
  );
  return total;
}

/**
 * Historial de cambios de estado con el nombre de quien los hizo.
 * @param {object} filtros - reporteId o ciudadanoId (solo sus reportes)
 */
async function listarHistorial({ reporteId, ciudadanoId } = {}) {
  const condiciones = [];
  const valores = [];
  if (reporteId) {
    condiciones.push('h.id_reporte = ?');
    valores.push(reporteId);
  }
  if (ciudadanoId) {
    condiciones.push('r.id_ciudadano = ?');
    valores.push(ciudadanoId);
  }
  const [filas] = await pool.query(
    `SELECT h.id_historial AS id, h.id_reporte AS reporteId,
            h.id_estado_anterior AS estadoAnterior, h.id_estado_nuevo AS estadoNuevo,
            DATE_FORMAT(h.fecha_cambio, '%Y-%m-%dT%H:%i:%s') AS fecha,
            CASE
              WHEN o.id_operario IS NOT NULL THEN CONCAT(o.nombre, ' ', o.apellido)
              WHEN a.id_admin IS NOT NULL THEN 'Administración'
              ELSE NULL
            END AS autor
       FROM historial_estado h
       JOIN reporte r ON r.id_reporte = h.id_reporte
       LEFT JOIN operario o ON o.id_operario = h.id_operario
       LEFT JOIN administrador a ON a.id_admin = h.id_admin
      ${condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : ''}
      ORDER BY h.fecha_cambio, h.id_historial`,
    valores
  );
  return filas;
}

/** Comprueba que la zona y la categoría existan y estén activas. */
async function catalogosActivos(zonaId, categoriaId) {
  const [[zona]] = await pool.query('SELECT activo FROM zona WHERE id_zona = ?', [zonaId]);
  const [[categoria]] = await pool.query('SELECT activo FROM categoria WHERE id_categoria = ?', [
    categoriaId,
  ]);
  return { zona: zona?.activo === 1, categoria: categoria?.activo === 1 };
}

module.exports = {
  listar,
  obtener,
  bloquearEstado,
  crear,
  cambiarEstado,
  contarLimpiezas,
  listarHistorial,
  catalogosActivos,
};
