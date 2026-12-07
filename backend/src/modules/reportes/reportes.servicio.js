const { ejecutarTransaccion } = require('../../config/database');
const AppError = require('../../shared/errors/AppError');
const { guardarFoto, borrarFoto, fotoDisponible } = require('../../shared/archivos/fotos');
const { ROL, ESTADO, NOMBRE_ESTADO, obtenerTransiciones } = require('../../shared/constantes');
const repositorio = require('./reportes.repositorio');

// Reglas de negocio de los reportes (RF-02 y RF-03). No conoce HTTP ni Express.

const conFoto = (reporte) => reporte && { ...reporte, foto: fotoDisponible(reporte.foto) };

/** El ciudadano solo ve sus propios reportes; operario y administrador ven todos. */
const filtroDeUsuario = (usuario) =>
  usuario.rol === ROL.CIUDADANO ? { ciudadanoId: usuario.ciudadanoId } : {};

/**
 * Lista los reportes visibles para el usuario, con filtros opcionales.
 * @param {object} usuario - datos del token
 * @param {object} filtros - estadoId, zonaId, categoriaId, buscar
 */
async function listar(usuario, filtros = {}) {
  const reportes = await repositorio.listar({ ...filtros, ...filtroDeUsuario(usuario) });
  return reportes.map(conFoto);
}

/**
 * Detalle de un reporte con su historial.
 * @throws {AppError} 404 si no existe o el ciudadano no es su autor
 */
async function obtener(id, usuario) {
  const reporte = await repositorio.obtener(id);
  const ajeno = usuario.rol === ROL.CIUDADANO && reporte?.ciudadanoId !== usuario.ciudadanoId;
  if (!reporte || ajeno) throw new AppError('El reporte no existe.', 404);
  const historial = await repositorio.listarHistorial({ reporteId: id });
  return { ...conFoto(reporte), historial };
}

/**
 * Crea un reporte en estado Pendiente con su foto y su primer registro de historial.
 * Todo ocurre en una transacción: si algo falla, no queda nada a medias.
 */
async function crear(datos, usuario) {
  const activos = await repositorio.catalogosActivos(datos.zonaId, datos.categoriaId);
  if (!activos.zona) {
    throw new AppError('Esa zona no está disponible. Elige otra.', 422, { campo: 'zonaId' });
  }
  if (!activos.categoria) {
    throw new AppError('Ese tipo de residuo no está disponible. Elige otro.', 422, {
      campo: 'categoriaId',
    });
  }
  const foto = guardarFoto(datos.foto);
  try {
    const id = await ejecutarTransaccion((conexion) =>
      repositorio.crear(
        {
          descripcion: datos.descripcion.trim(),
          latitud: Number(datos.latitud),
          longitud: Number(datos.longitud),
          zonaId: Number(datos.zonaId),
          categoriaId: Number(datos.categoriaId),
          ciudadanoId: usuario.ciudadanoId,
          foto,
        },
        conexion
      )
    );
    return conFoto(await repositorio.obtener(id));
  } catch (error) {
    borrarFoto(foto); // no deja archivos huérfanos
    throw error;
  }
}

/**
 * Cambia el estado respetando las transiciones del rol y deja el registro en el historial.
 * Para pasar a Resuelto debe existir una acción de limpieza que retiró residuos.
 */
async function cambiarEstado(id, estadoNuevo, usuario) {
  await ejecutarTransaccion(async (conexion) => {
    const actual = await repositorio.bloquearEstado(id, conexion);
    if (!actual) throw new AppError('El reporte no existe.', 404);
    if (actual === estadoNuevo) {
      throw new AppError(`El reporte ya está ${NOMBRE_ESTADO[actual]}.`, 409, {
        campo: 'estadoId',
      });
    }
    if (!obtenerTransiciones(usuario.rol, actual).includes(estadoNuevo)) {
      throw new AppError(
        `No puedes pasar un reporte de ${NOMBRE_ESTADO[actual]} a ${NOMBRE_ESTADO[estadoNuevo]}.`,
        409,
        { campo: 'estadoId' }
      );
    }
    if (
      estadoNuevo === ESTADO.RESUELTO &&
      (await repositorio.contarLimpiezas(id, conexion)) === 0
    ) {
      throw new AppError(
        'Falta una acción de limpieza. El operario debe registrarla antes de marcarlo como Resuelto.',
        409,
        { campo: 'estadoId' }
      );
    }
    await repositorio.cambiarEstado(
      {
        id,
        anterior: actual,
        nuevo: estadoNuevo,
        operarioId: usuario.operarioId,
        administradorId: usuario.administradorId,
      },
      conexion
    );
  });
  return conFoto(await repositorio.obtener(id));
}

/** Historial de todos los reportes visibles para el usuario. */
const listarHistorial = (usuario) => repositorio.listarHistorial(filtroDeUsuario(usuario));

module.exports = { listar, obtener, crear, cambiarEstado, listarHistorial };
