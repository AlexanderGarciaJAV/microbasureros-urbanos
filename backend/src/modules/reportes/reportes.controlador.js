const responder = require('../../shared/respuesta');
const AppError = require('../../shared/errors/AppError');
const servicio = require('./reportes.servicio');

// Convierte el parámetro :id en número o responde 404.
function idDeRuta(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('El reporte no existe.', 404);
  return id;
}

/** GET /api/v1/reportes */
async function listar(req, res) {
  const { estadoId, zonaId, categoriaId, buscar } = req.query;
  const reportes = await servicio.listar(req.usuario, {
    estadoId: estadoId && Number(estadoId),
    zonaId: zonaId && Number(zonaId),
    categoriaId: categoriaId && Number(categoriaId),
    buscar: buscar?.trim(),
  });
  return responder(res, 200, `${reportes.length} reportes encontrados.`, reportes);
}

/** GET /api/v1/reportes/:id */
async function obtener(req, res) {
  return responder(
    res,
    200,
    'Reporte encontrado.',
    await servicio.obtener(idDeRuta(req), req.usuario)
  );
}

/** POST /api/v1/reportes */
async function crear(req, res) {
  const reporte = await servicio.crear(req.body, req.usuario);
  res.location(`/api/v1/reportes/${reporte.id}`);
  return responder(res, 201, `Recibimos tu reporte ${reporte.codigo}.`, reporte);
}

/** PATCH /api/v1/reportes/:id/estado */
async function cambiarEstado(req, res) {
  const reporte = await servicio.cambiarEstado(idDeRuta(req), req.body.estadoId, req.usuario);
  return responder(res, 200, `${reporte.codigo} cambió de estado.`, reporte);
}

/** GET /api/v1/historial */
async function listarHistorial(req, res) {
  const historial = await servicio.listarHistorial(req.usuario);
  return responder(res, 200, `${historial.length} cambios de estado.`, historial);
}

module.exports = { listar, obtener, crear, cambiarEstado, listarHistorial };
