const AppError = require('../errors/AppError');

// Errores de MySQL que tienen una explicación útil para el usuario.
const ERRORES_MYSQL = {
  ER_DUP_ENTRY: ['Ese registro ya existe.', 409],
  ER_ROW_IS_REFERENCED_2: ['No se puede eliminar: otros registros dependen de este.', 409],
  ER_NO_REFERENCED_ROW_2: ['Uno de los datos relacionados no existe.', 422],
  ER_CHECK_CONSTRAINT_VIOLATED: ['Un dato no cumple el formato permitido.', 422],
};

/** Convierte cualquier error en una respuesta JSON con el mismo formato. */
// Express reconoce el manejador de errores por sus cuatro parámetros.
// eslint-disable-next-line no-unused-vars
function manejarErrores(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.estadoHttp).json({
      exito: false,
      mensaje: error.message,
      ...(error.campo && { campo: error.campo }),
      ...(error.errores && { errores: error.errores }),
    });
  }
  // JSON mal formado en el cuerpo de la petición.
  if (error.type === 'entity.parse.failed') {
    return res
      .status(400)
      .json({ exito: false, mensaje: 'El cuerpo de la petición no es un JSON válido.' });
  }
  if (error.type === 'entity.too.large') {
    return res
      .status(413)
      .json({
        exito: false,
        mensaje: 'La petición es muy grande. La foto debe pesar menos de 5 MB.',
      });
  }
  // El trigger trg_reporte_resuelto responde con SQLSTATE 45000.
  if (error.sqlState === '45000') {
    return res.status(409).json({
      exito: false,
      mensaje: 'Falta una acción de limpieza. Regístrala antes de marcar el reporte como Resuelto.',
    });
  }
  if (ERRORES_MYSQL[error.code]) {
    const [mensaje, estado] = ERRORES_MYSQL[error.code];
    return res.status(estado).json({ exito: false, mensaje });
  }
  console.error(error); // el detalle queda en el servidor, nunca en el cliente
  return res.status(500).json({ exito: false, mensaje: 'Error interno del servidor' });
}

module.exports = manejarErrores;
