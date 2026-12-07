/**
 * Envuelve un controlador asíncrono para que sus errores lleguen a manejarErrores.
 * Express 4 no captura por sí solo las promesas rechazadas.
 * @param {Function} controlador - (req, res, next) => Promise
 * @returns {Function} middleware de Express
 */
const asincrono = (controlador) => (req, res, next) =>
  Promise.resolve(controlador(req, res, next)).catch(next);

module.exports = asincrono;
