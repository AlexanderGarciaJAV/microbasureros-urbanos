const responder = require('../../shared/respuesta');
const servicio = require('./auth.servicio');

// El controlador solo traduce HTTP: lee la petición, llama al servicio y responde.

/** POST /api/v1/auth/registro */
async function registrar(req, res) {
  const datos = await servicio.registrar(req.body);
  return responder(res, 201, 'Registro exitoso. Ya puedes reportar microbasureros.', datos);
}

/** POST /api/v1/auth/login */
async function iniciarSesion(req, res) {
  const datos = await servicio.iniciarSesion(req.body);
  return responder(res, 200, 'Autenticación satisfactoria.', datos);
}

/** GET /api/v1/auth/perfil: devuelve los datos del token vigente. */
async function perfil(req, res) {
  const { iat, exp, ...usuario } = req.usuario; // fechas internas del token
  return responder(res, 200, 'Sesión activa.', {
    usuario,
    expira: new Date(exp * 1000).toISOString(),
  });
}

module.exports = { registrar, iniciarSesion, perfil };
