const responder = require('../../shared/respuesta');
const servicio = require('./acciones.servicio');

/** GET /api/v1/acciones?reporteId= */
async function listar(req, res) {
  const acciones = await servicio.listar(req.usuario, Number(req.query.reporteId) || undefined);
  return responder(res, 200, `${acciones.length} acciones de limpieza.`, acciones);
}

/** POST /api/v1/acciones */
async function registrar(req, res) {
  const accion = await servicio.registrar(
    { ...req.body, reporteId: Number(req.body.reporteId) },
    req.usuario
  );
  return responder(res, 201, 'Guardamos la acción de limpieza.', accion);
}

module.exports = { listar, registrar };
