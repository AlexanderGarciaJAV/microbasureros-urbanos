const AppError = require('../errors/AppError');

/**
 * Limita los intentos de inicio de sesión por dirección IP para frenar ataques de fuerza bruta.
 * Guarda los intentos en memoria: suficiente para un solo servidor.
 * @param {object} [opciones]
 * @param {number} [opciones.maximo=10] - intentos permitidos en la ventana
 * @param {number} [opciones.ventanaMs=60000] - duración de la ventana en milisegundos
 */
function limitarIntentos({ maximo = 10, ventanaMs = 60_000 } = {}) {
  const intentos = new Map(); // ip -> { total, inicio }

  return (req, res, next) => {
    const ahora = Date.now();
    const registro = intentos.get(req.ip);
    if (!registro || ahora - registro.inicio > ventanaMs) {
      intentos.set(req.ip, { total: 1, inicio: ahora });
      return next();
    }
    registro.total += 1;
    if (registro.total > maximo) {
      const segundos = Math.ceil((ventanaMs - (ahora - registro.inicio)) / 1000);
      res.set('Retry-After', String(segundos));
      return next(
        new AppError(`Demasiados intentos. Espera ${segundos} segundos y vuelve a intentarlo.`, 429)
      );
    }
    return next();
  };
}

module.exports = limitarIntentos;
