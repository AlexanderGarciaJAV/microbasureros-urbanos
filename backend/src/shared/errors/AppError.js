// Error esperado: se lanza a propósito cuando una regla de negocio no se cumple.
class AppError extends Error {
  /**
   * @param {string} mensaje - Texto para el usuario: qué pasó y cómo resolverlo.
   * @param {number} [estadoHttp=400] - Código HTTP de la respuesta.
   * @param {object} [detalle] - Campo con error (`campo`) o errores por campo (`errores`).
   */
  constructor(mensaje, estadoHttp = 400, detalle = {}) {
    super(mensaje);
    this.estadoHttp = estadoHttp;
    this.campo = detalle.campo ?? null;
    this.errores = detalle.errores ?? null;
  }
}

module.exports = AppError;
