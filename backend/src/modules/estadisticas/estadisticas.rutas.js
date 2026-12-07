const { Router } = require('express');
const { pool } = require('../../config/database');
const asincrono = require('../../shared/middlewares/asincrono');
const { autenticar, autorizar } = require('../../shared/middlewares/autenticar');
const responder = require('../../shared/respuesta');
const { ROL } = require('../../shared/constantes');

// Estadísticas para la administración (RF-05). Cada indicador sale de una consulta agregada.

/** Totales por estado, zona y categoría. */
async function calcular() {
  const [[totales]] = await pool.query(
    `SELECT COUNT(*) AS total,
            SUM(id_estado = 1) AS pendientes,
            SUM(id_estado = 2) AS enProceso,
            SUM(id_estado = 3) AS resueltos,
            SUM(id_estado = 4) AS rechazados
       FROM reporte`
  );
  const [porEstado] = await pool.query(
    `SELECT e.id_estado AS id, e.nombre_estado AS nombre, COUNT(r.id_reporte) AS total
       FROM estado_reporte e LEFT JOIN reporte r ON r.id_estado = e.id_estado
      GROUP BY e.id_estado, e.nombre_estado ORDER BY e.id_estado`
  );
  const [porZona] = await pool.query(
    `SELECT z.id_zona AS id, z.nombre_zona AS nombre, z.barrio, COUNT(r.id_reporte) AS total,
            SUM(r.id_estado = 3) AS resueltos
       FROM zona z LEFT JOIN reporte r ON r.id_zona = z.id_zona
      GROUP BY z.id_zona, z.nombre_zona, z.barrio ORDER BY total DESC, z.id_zona`
  );
  const [porCategoria] = await pool.query(
    `SELECT c.id_categoria AS id, c.nombre_categoria AS nombre, COUNT(r.id_reporte) AS total
       FROM categoria c LEFT JOIN reporte r ON r.id_categoria = c.id_categoria
      GROUP BY c.id_categoria, c.nombre_categoria ORDER BY total DESC, c.id_categoria`
  );
  // SUM devuelve texto decimal en mysql2: se convierte a número.
  const numeros = (fila) =>
    Object.fromEntries(
      Object.entries(fila).map(([k, v]) => [
        k,
        typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v,
      ])
    );
  return {
    ...numeros(totales),
    porcentajeResueltos: totales.total
      ? Math.round((Number(totales.resueltos) * 100) / totales.total)
      : 0,
    porEstado: porEstado.map(numeros),
    porZona: porZona.map((fila) => numeros({ ...fila, resueltos: fila.resueltos ?? '0' })),
    porCategoria: porCategoria.map(numeros),
  };
}

const rutas = Router();

/** GET /api/v1/estadisticas: solo administración. */
rutas.get(
  '/',
  autenticar,
  autorizar(ROL.ADMINISTRADOR),
  asincrono(async (req, res) => responder(res, 200, 'Estadísticas actualizadas.', await calcular()))
);

module.exports = rutas;
