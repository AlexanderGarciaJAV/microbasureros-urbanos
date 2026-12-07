const { pool } = require('../../config/database');

// Las tres tablas de usuarios del modelo relacional se leen como una sola cuenta.
// El rol sale de la tabla de origen; en administrador, 'admin' y 'supervisor' son administración.
const CUENTAS = `
  SELECT id_ciudadano AS id, nombre, apellido, correo, contrasena_hash, activo, 'ciudadano' AS rol
    FROM ciudadano
  UNION ALL
  SELECT id_operario, nombre, apellido, correo, contrasena_hash, activo, 'operario'
    FROM operario
  UNION ALL
  SELECT id_admin, nombre, apellido, correo, contrasena_hash, activo, 'administrador'
    FROM administrador`;

/**
 * Busca una cuenta por correo, sin importar mayúsculas.
 * @param {string} correo
 * @returns {Promise<object|null>} cuenta con su contrasena_hash, o null
 */
async function buscarPorCorreo(correo) {
  const [filas] = await pool.query(
    `SELECT * FROM (${CUENTAS}) AS cuenta WHERE LOWER(correo) = LOWER(?) LIMIT 1`,
    [correo]
  );
  return filas[0] ?? null;
}

/**
 * Guarda un ciudadano nuevo. La contraseña ya llega cifrada con bcrypt.
 * @returns {Promise<number>} id del ciudadano creado
 */
async function crearCiudadano({ nombre, apellido, correo, telefono, contrasenaHash }) {
  const [resultado] = await pool.query(
    `INSERT INTO ciudadano (nombre, apellido, correo, telefono, contrasena_hash)
     VALUES (?, ?, ?, ?, ?)`,
    [nombre, apellido, correo, telefono || null, contrasenaHash]
  );
  return resultado.insertId;
}

module.exports = { buscarPorCorreo, crearCiudadano };
