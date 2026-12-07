const { Router } = require('express');
const { pool } = require('../../config/database');
const AppError = require('../../shared/errors/AppError');
const asincrono = require('../../shared/middlewares/asincrono');
const { autenticar, autorizar } = require('../../shared/middlewares/autenticar');
const validar = require('../../shared/middlewares/validar');
const responder = require('../../shared/respuesta');
const r = require('../../shared/validacion/reglas');
const { ROL } = require('../../shared/constantes');

/**
 * Crea el CRUD de un catálogo (zonas o categorías) a partir de su configuración.
 * Para agregar otro catálogo basta con otra configuración: este archivo no cambia.
 *
 * @param {object} config
 * @param {string} config.tabla - tabla de MySQL
 * @param {string} config.llave - columna de la llave primaria
 * @param {object} config.columnas - { campoApi: 'columna_sql' } sin el id ni activo
 * @param {string[]} config.unicos - campos que juntos no se pueden repetir
 * @param {object} config.esquema - reglas de validación del cuerpo
 * @param {object} config.textos - singular, plural, repetido, enUso(total)
 */
function crearCatalogo({ tabla, llave, columnas, unicos, esquema, textos }) {
  const campos = Object.keys(columnas);
  const seleccion = [
    `${llave} AS id`,
    ...campos.map((campo) => `${columnas[campo]} AS ${campo}`),
    'activo = 1 AS activo',
  ].join(', ');

  // Convierte activo (0/1) en booleano para el frontend.
  const formatear = (fila) => fila && { ...fila, activo: Boolean(fila.activo) };

  const repositorio = {
    async listar({ soloActivos } = {}) {
      const [filas] = await pool.query(
        `SELECT ${seleccion} FROM ${tabla} ${soloActivos ? 'WHERE activo = 1' : ''} ORDER BY ${llave}`
      );
      return filas.map(formatear);
    },
    async obtener(id) {
      const [filas] = await pool.query(`SELECT ${seleccion} FROM ${tabla} WHERE ${llave} = ?`, [
        id,
      ]);
      return formatear(filas[0] ?? null);
    },
    // La intercalación utf8mb4_0900_ai_ci ignora mayúsculas y tildes al comparar.
    async existeRepetido(datos, idActual) {
      const condiciones = unicos.map((campo) => `${columnas[campo]} = ?`).join(' AND ');
      const [filas] = await pool.query(
        `SELECT ${llave} FROM ${tabla} WHERE ${condiciones} AND ${llave} <> ? LIMIT 1`,
        [...unicos.map((campo) => String(datos[campo]).trim()), idActual ?? 0]
      );
      return filas.length > 0;
    },
    async crear(datos) {
      const [resultado] = await pool.query(
        `INSERT INTO ${tabla} (${campos.map((campo) => columnas[campo]).join(', ')}) VALUES (${campos
          .map(() => '?')
          .join(', ')})`,
        campos.map((campo) => datos[campo] ?? null)
      );
      return resultado.insertId;
    },
    async actualizar(id, datos) {
      await pool.query(
        `UPDATE ${tabla} SET ${campos.map((campo) => `${columnas[campo]} = ?`).join(', ')} WHERE ${llave} = ?`,
        [...campos.map((campo) => datos[campo] ?? null), id]
      );
    },
    async cambiarActivo(id, activo) {
      await pool.query(`UPDATE ${tabla} SET activo = ? WHERE ${llave} = ?`, [activo ? 1 : 0, id]);
    },
    async contarReportes(id) {
      const [[{ total }]] = await pool.query(
        `SELECT COUNT(*) AS total FROM reporte WHERE ${llave} = ?`,
        [id]
      );
      return total;
    },
    async eliminar(id) {
      await pool.query(`DELETE FROM ${tabla} WHERE ${llave} = ?`, [id]);
    },
  };

  // Reglas de negocio del catálogo.
  const limpiar = (datos) =>
    Object.fromEntries(
      campos.map((campo) => [
        campo,
        typeof datos[campo] === 'string' ? datos[campo].trim() || null : datos[campo],
      ])
    );

  const servicio = {
    listar: (usuario) =>
      // El ciudadano solo ve lo activo: es lo que puede elegir al reportar.
      repositorio.listar({ soloActivos: usuario.rol === ROL.CIUDADANO }),
    async obtenerExistente(id) {
      const registro = await repositorio.obtener(id);
      if (!registro) throw new AppError(`${textos.singular} no existe.`, 404);
      return registro;
    },
    async guardar(datos, id) {
      if (id) await servicio.obtenerExistente(id);
      if (await repositorio.existeRepetido(datos, id)) {
        throw new AppError(textos.repetido, 409, { campo: unicos[0] });
      }
      const nuevoId = id ?? (await repositorio.crear(limpiar(datos)));
      if (id) await repositorio.actualizar(id, limpiar(datos));
      return repositorio.obtener(nuevoId);
    },
    async cambiarActivo(id, activo) {
      await servicio.obtenerExistente(id);
      await repositorio.cambiarActivo(id, activo);
      return repositorio.obtener(id);
    },
    // No se borra lo que tiene reportes: se ofrece desactivarlo para conservar el histórico.
    async eliminar(id) {
      const registro = await servicio.obtenerExistente(id);
      const enUso = await repositorio.contarReportes(id);
      if (enUso > 0) throw new AppError(textos.enUso(enUso), 409);
      await repositorio.eliminar(id);
      return registro;
    },
  };

  const idDeRuta = (req) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new AppError(`${textos.singular} no existe.`, 404);
    return id;
  };

  const rutas = Router();
  const soloAdministrador = autorizar(ROL.ADMINISTRADOR);
  rutas.use(autenticar);

  rutas.get(
    '/',
    asincrono(async (req, res) => {
      const lista = await servicio.listar(req.usuario);
      return responder(res, 200, `${lista.length} ${textos.plural}.`, lista);
    })
  );
  rutas.get(
    '/:id',
    asincrono(async (req, res) =>
      responder(res, 200, 'Registro encontrado.', await servicio.obtenerExistente(idDeRuta(req)))
    )
  );
  rutas.post(
    '/',
    soloAdministrador,
    validar(esquema),
    asincrono(async (req, res) => {
      const registro = await servicio.guardar(req.body);
      return responder(res, 201, `${textos.singular} se guardó.`, registro);
    })
  );
  rutas.put(
    '/:id',
    soloAdministrador,
    validar(esquema),
    asincrono(async (req, res) => {
      const registro = await servicio.guardar(req.body, idDeRuta(req));
      return responder(res, 200, `${textos.singular} se actualizó.`, registro);
    })
  );
  rutas.patch(
    '/:id/activo',
    soloAdministrador,
    validar({ activo: [r.booleano()] }),
    asincrono(async (req, res) => {
      const registro = await servicio.cambiarActivo(idDeRuta(req), req.body.activo);
      const estado = registro.activo ? 'se activó' : 'se desactivó';
      return responder(res, 200, `${textos.singular} ${estado}.`, registro);
    })
  );
  rutas.delete(
    '/:id',
    soloAdministrador,
    asincrono(async (req, res) => {
      const registro = await servicio.eliminar(idDeRuta(req));
      return responder(res, 200, `${textos.singular} se eliminó.`, registro);
    })
  );

  return { rutas, servicio, repositorio };
}

module.exports = crearCatalogo;
