const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const AppError = require('../errors/AppError');

/**
 * Exige un token JWT en el encabezado Authorization: Bearer <token>.
 * Si es válido deja los datos del usuario en req.usuario.
 */
function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new AppError('Inicia sesión para continuar.', 401));
  }
  try {
    req.usuario = jwt.verify(token, env.jwt.secreto);
    return next();
  } catch {
    return next(new AppError('La sesión expiró o no es válida. Inicia sesión de nuevo.', 401));
  }
}

/**
 * Permite el paso solo a los roles indicados. Se usa después de autenticar.
 * @param {...string} roles - ciudadano, operario o administrador
 */
const autorizar =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.usuario.rol)
      ? next()
      : next(new AppError('Tu rol no tiene permiso para esta acción.', 403));

module.exports = { autenticar, autorizar };
