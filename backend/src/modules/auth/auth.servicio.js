const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const AppError = require('../../shared/errors/AppError');
const repositorio = require('./auth.repositorio');

const RONDAS_BCRYPT = 10;

// Mensaje único para correo inexistente y contraseña errada: no revela cuál de los dos falló.
const ERROR_AUTENTICACION = 'Error en la autenticación: el correo o la contraseña no coinciden.';

// Hash con el que se compara cuando el correo no existe, para que la respuesta tarde lo mismo.
const HASH_FALSO = bcrypt.hashSync('cuenta-inexistente', RONDAS_BCRYPT);

/**
 * Datos públicos de la sesión. Nunca incluye la contraseña ni su hash.
 * Las claves ciudadanoId y operarioId son las que usa el frontend.
 */
function sesionPublica(cuenta) {
  return {
    id: `${cuenta.rol}-${cuenta.id}`,
    nombre: `${cuenta.nombre} ${cuenta.apellido}`.trim(),
    correo: cuenta.correo,
    rol: cuenta.rol,
    ...(cuenta.rol === 'ciudadano' && { ciudadanoId: cuenta.id }),
    ...(cuenta.rol === 'operario' && { operarioId: cuenta.id }),
    ...(cuenta.rol === 'administrador' && { administradorId: cuenta.id }),
  };
}

/** Firma el token JWT con los datos de la sesión. */
const firmarToken = (usuario) => jwt.sign(usuario, env.jwt.secreto, { expiresIn: env.jwt.expira });

/**
 * Registra un ciudadano. El correo no puede existir en ninguna de las tres tablas de usuarios.
 * @returns {Promise<{usuario: object, token: string}>}
 */
async function registrar({ nombre, apellido, correo, telefono, contrasena }) {
  const correoLimpio = correo.trim().toLowerCase();
  if (await repositorio.buscarPorCorreo(correoLimpio)) {
    throw new AppError('Ya existe una cuenta con este correo. Inicia sesión.', 409, {
      campo: 'correo',
    });
  }
  const contrasenaHash = await bcrypt.hash(contrasena, RONDAS_BCRYPT);
  const id = await repositorio.crearCiudadano({
    nombre: nombre.trim(),
    apellido: apellido.trim(),
    correo: correoLimpio,
    telefono,
    contrasenaHash,
  });
  const usuario = sesionPublica({
    id,
    nombre: nombre.trim(),
    apellido: apellido.trim(),
    correo: correoLimpio,
    rol: 'ciudadano',
  });
  return { usuario, token: firmarToken(usuario) };
}

/**
 * Inicia sesión con correo y contraseña.
 * @returns {Promise<{usuario: object, token: string}>}
 * @throws {AppError} 401 si el correo o la contraseña no coinciden, 403 si la cuenta está inactiva
 */
async function iniciarSesion({ correo, contrasena }) {
  const cuenta = await repositorio.buscarPorCorreo(correo.trim());
  const coincide = await bcrypt.compare(contrasena, cuenta?.contrasena_hash || HASH_FALSO);
  if (!cuenta || !cuenta.contrasena_hash || !coincide) {
    throw new AppError(ERROR_AUTENTICACION, 401);
  }
  if (!cuenta.activo) {
    throw new AppError('La cuenta está desactivada. Comunícate con la administración.', 403);
  }
  const usuario = sesionPublica(cuenta);
  return { usuario, token: firmarToken(usuario) };
}

module.exports = { registrar, iniciarSesion, sesionPublica };
