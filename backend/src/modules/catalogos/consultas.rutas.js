const { Router } = require('express');
const { pool } = require('../../config/database');
const asincrono = require('../../shared/middlewares/asincrono');
const { autenticar } = require('../../shared/middlewares/autenticar');
const responder = require('../../shared/respuesta');

// Catálogos de solo lectura: municipios y estados de reporte. Cada ruta exige sesión
// (no se usa rutas.use porque este enrutador se monta en la raíz de /api/v1).
const rutas = Router();

/** GET /api/v1/municipios */
rutas.get(
  '/municipios',
  autenticar,
  asincrono(async (req, res) => {
    const [filas] = await pool.query(
      `SELECT id_municipio AS id, nombre_municipio AS nombre, departamento
         FROM municipio ORDER BY nombre_municipio`
    );
    return responder(res, 200, `${filas.length} municipios.`, filas);
  })
);

/** GET /api/v1/estados */
rutas.get(
  '/estados',
  autenticar,
  asincrono(async (req, res) => {
    const [filas] = await pool.query(
      'SELECT id_estado AS id, nombre_estado AS nombre, descripcion FROM estado_reporte ORDER BY id_estado'
    );
    return responder(res, 200, `${filas.length} estados.`, filas);
  })
);

module.exports = rutas;
