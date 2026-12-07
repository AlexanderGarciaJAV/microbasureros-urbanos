import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearServiciosApi } from '../src/api/crearServiciosApi.js';

// Simula fetch: guarda cada petición y responde con lo que indique la prueba.
function falsoFetch(responder) {
  const peticiones = [];
  const hacer = async (url, opciones) => {
    peticiones.push({ url, ...opciones });
    const { estado = 200, cuerpo } = responder(url, opciones);
    return { ok: estado < 400, status: estado, json: async () => cuerpo };
  };
  return { hacer, peticiones };
}

const BASE = 'http://localhost:3000/api/v1';

test('el inicio de sesión guarda el token y lo envía en las siguientes peticiones', async () => {
  const red = falsoFetch((url) =>
    url.endsWith('/auth/login')
      ? { cuerpo: { exito: true, datos: { usuario: { rol: 'ciudadano' }, token: 'abc' } } }
      : { cuerpo: { exito: true, datos: [{ id: 1, foto: '/uploads/a.png' }] } }
  );
  const api = crearServiciosApi(BASE, red.hacer);
  const usuario = await api.auth.iniciarSesion({ correo: 'a@b.co', contrasena: 'x' });
  const reportes = await api.reportes.listar();

  assert.equal(usuario.rol, 'ciudadano');
  assert.equal(red.peticiones[1].headers.Authorization, 'Bearer abc');
  assert.equal(reportes[0].foto, 'http://localhost:3000/uploads/a.png');
});

test('un error de la API llega como ErrorNegocio con su mensaje y código', async () => {
  const red = falsoFetch(() => ({
    estado: 401,
    cuerpo: {
      exito: false,
      mensaje: 'Error en la autenticación: el correo o la contraseña no coinciden.',
    },
  }));
  const api = crearServiciosApi(BASE, red.hacer);
  await assert.rejects(api.auth.iniciarSesion({ correo: 'a@b.co', contrasena: 'mal' }), {
    name: 'ErrorNegocio',
    codigo: 401,
    message: /Error en la autenticación/,
  });
});

test('guardar un catálogo usa PUT si tiene id y POST si es nuevo', async () => {
  const red = falsoFetch(() => ({ cuerpo: { exito: true, datos: {} } }));
  const api = crearServiciosApi(BASE, red.hacer);
  await api.zonas.guardar({ id: 3, nombre: 'Sur' });
  await api.zonas.guardar({ nombre: 'Nueva' });

  assert.equal(red.peticiones[0].method, 'PUT');
  assert.ok(red.peticiones[0].url.endsWith('/zonas/3'));
  assert.deepEqual(JSON.parse(red.peticiones[0].body), { nombre: 'Sur' });
  assert.equal(red.peticiones[1].method, 'POST');
});

test('sin conexión se muestra un mensaje claro', async () => {
  const api = crearServiciosApi(BASE, async () => {
    throw new TypeError('Failed to fetch');
  });
  await assert.rejects(api.zonas.listar(), { codigo: 0, message: /No hay conexión/ });
});
