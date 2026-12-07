const { ejecutarTransaccion } = require('../../config/database');
const AppError = require('../../shared/errors/AppError');
const { ROL, ESTADO } = require('../../shared/constantes');
const reportes = require('../reportes/reportes.repositorio');
const repositorio = require('./acciones.repositorio');

// Reglas de negocio de las acciones de limpieza (RF-03).

/** El ciudadano ve las acciones de sus reportes; los demás roles ven todas. */
const listar = (usuario, reporteId) =>
  repositorio.listar({
    reporteId,
    ...(usuario.rol === ROL.CIUDADANO && { ciudadanoId: usuario.ciudadanoId }),
  });

/**
 * Registra una acción de limpieza del operario autenticado.
 * - El reporte debe existir y no estar Resuelto ni Rechazado.
 * - Si otro operario ya lo atiende, no se permite.
 */
async function registrar({ reporteId, resultado, descripcion }, usuario) {
  const id = await ejecutarTransaccion(async (conexion) => {
    const estado = await reportes.bloquearEstado(reporteId, conexion);
    if (!estado) throw new AppError('El reporte no existe.', 404, { campo: 'reporteId' });
    if (estado === ESTADO.RESUELTO || estado === ESTADO.RECHAZADO) {
      throw new AppError(
        'El reporte ya está cerrado. Pide a la administración que lo reabra.',
        409
      );
    }
    const asignado = await repositorio.operarioAsignado(reporteId, conexion);
    if (asignado && asignado !== usuario.operarioId) {
      throw new AppError('Este reporte lo atiende otro operario.', 409);
    }
    return repositorio.crear(
      { reporteId, operarioId: usuario.operarioId, resultado, descripcion: descripcion.trim() },
      conexion
    );
  });
  return repositorio.obtener(id);
}

module.exports = { listar, registrar };
