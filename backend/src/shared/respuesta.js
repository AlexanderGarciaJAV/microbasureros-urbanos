/**
 * Envía una respuesta exitosa con el formato común de la API:
 * { exito: true, mensaje, datos }
 * @param {import('express').Response} res
 * @param {number} estadoHttp
 * @param {string} mensaje
 * @param {*} [datos]
 */
function responder(res, estadoHttp, mensaje, datos) {
  return res
    .status(estadoHttp)
    .json({ exito: true, mensaje, ...(datos !== undefined && { datos }) });
}

module.exports = responder;
