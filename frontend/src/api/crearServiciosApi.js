// Servicios que hablan con la API REST del backend. Devuelven el mismo objeto que
// crearServiciosMemoria, por eso los contextos y las vistas no cambian.
import { ErrorNegocio } from './ErrorNegocio.js';

/**
 * @param {string} baseUrl dirección de la API, por ejemplo http://localhost:3000/api/v1
 * @param {typeof fetch} [hacerPeticion] se cambia en las pruebas para no usar la red
 */
export function crearServiciosApi(baseUrl, hacerPeticion = (...args) => fetch(...args)) {
  const base = baseUrl.replace(/\/$/, '');
  const origen = new URL(base).origin;
  let token = null;

  // Toda petición lleva el token y convierte la respuesta {exito, mensaje, datos}.
  async function pedir(ruta, { metodo = 'GET', cuerpo } = {}) {
    let respuesta;
    try {
      respuesta = await hacerPeticion(`${base}${ruta}`, {
        method: metodo,
        headers: {
          ...(cuerpo !== undefined && { 'Content-Type': 'application/json' }),
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      });
    } catch {
      throw new ErrorNegocio('No hay conexión con el servidor. Intenta de nuevo en un momento.', 0);
    }
    const json = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok || json.exito === false) {
      throw new ErrorNegocio(
        json.mensaje ?? 'Ocurrió un error inesperado. Intenta de nuevo.',
        respuesta.status,
        json.campo ?? json.errores?.[0]?.campo ?? null
      );
    }
    return json.datos;
  }

  // La API guarda la foto como /uploads/archivo.jpg; el navegador necesita la dirección completa.
  const conFoto = (reporte) => ({
    ...reporte,
    foto: reporte.foto?.startsWith('/') ? `${origen}${reporte.foto}` : reporte.foto,
  });

  const abrirSesion = ({ usuario, token: nuevo }) => {
    token = nuevo;
    return usuario;
  };

  const catalogo = (ruta) => ({
    listar: () => pedir(ruta),
    guardar: ({ id, ...datos }) =>
      id
        ? pedir(`${ruta}/${id}`, { metodo: 'PUT', cuerpo: datos })
        : pedir(ruta, { metodo: 'POST', cuerpo: datos }),
    cambiarActivo: (id, activo) =>
      pedir(`${ruta}/${id}/activo`, { metodo: 'PATCH', cuerpo: { activo } }),
    eliminar: (id) => pedir(`${ruta}/${id}`, { metodo: 'DELETE' }),
  });

  return {
    auth: {
      iniciarSesion: async (credenciales) =>
        abrirSesion(await pedir('/auth/login', { metodo: 'POST', cuerpo: credenciales })),
      registrarCiudadano: async (datos) =>
        abrirSesion(await pedir('/auth/registro', { metodo: 'POST', cuerpo: datos })),
      cerrarSesion: () => {
        token = null;
      },
    },
    // La API ya filtra por rol con el token, por eso no se envía el usuario.
    reportes: {
      listar: async () => (await pedir('/reportes')).map(conFoto),
      crear: async (reporte) =>
        conFoto(await pedir('/reportes', { metodo: 'POST', cuerpo: reporte })),
      cambiarEstado: async (id, estadoId) =>
        conFoto(await pedir(`/reportes/${id}/estado`, { metodo: 'PATCH', cuerpo: { estadoId } })),
      listarHistorial: () => pedir('/historial'),
    },
    acciones: {
      listar: () => pedir('/acciones'),
      registrar: (accion) => pedir('/acciones', { metodo: 'POST', cuerpo: accion }),
    },
    zonas: catalogo('/zonas'),
    categorias: catalogo('/categorias'),
  };
}
