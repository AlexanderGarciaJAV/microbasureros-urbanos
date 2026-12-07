const AppError = require('../errors/AppError');
const { validarObjeto } = require('../validacion/reglas');

/**
 * Valida req.body (o req.query) con un esquema antes de llegar al controlador.
 * Responde 422 con un mensaje por cada campo que falla.
 * @param {object} esquema - { campo: [reglas] }
 * @param {'body'|'query'} [origen='body']
 */
const validar =
  (esquema, origen = 'body') =>
  (req, res, next) => {
    const errores = validarObjeto(req[origen], esquema);
    const campos = Object.keys(errores);
    if (campos.length === 0) return next();
    return next(new AppError('Revisa los datos marcados.', 422, { campo: campos[0], errores }));
  };

module.exports = validar;
