const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { api, reiniciarBase, tokenDe, cerrar } = require('./apoyo');

// PNG de 1 × 1 píxel: basta para probar la carga de la fotografía.
const FOTO =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const NUEVO = {
  foto: FOTO,
  latitud: 7.7611,
  longitud: -73.3925,
  zonaId: 1,
  categoriaId: 4,
  descripcion: 'Caneca desbordada y basura en el andén, junto a la cancha.',
};

let ciudadano;
let operario;
let administrador;
let creado;

before(async () => {
  await reiniciarBase();
  [ciudadano, operario, administrador] = await Promise.all(
    ['ciudadano', 'operario', 'administrador'].map(tokenDe)
  );
});
after(async () => {
  if (creado?.foto) fs.rmSync(path.join(__dirname, '..', creado.foto), { force: true });
  await cerrar();
});

test('sin token no se pueden consultar reportes', async () => {
  assert.equal((await api().get('/api/v1/reportes')).status, 401);
});

test('el ciudadano solo ve sus reportes y el administrador ve todos', async () => {
  const propios = await api().get('/api/v1/reportes').set('Authorization', ciudadano);
  assert.equal(propios.status, 200);
  assert.ok(propios.body.datos.length > 0);
  assert.ok(propios.body.datos.every((reporte) => reporte.ciudadanoId === 1));

  const todos = await api().get('/api/v1/reportes').set('Authorization', administrador);
  assert.equal(todos.body.datos.length, 12);
  assert.equal(todos.body.datos.at(-1).codigo, 'REP-001');
});

test('los filtros por estado y por texto funcionan', async () => {
  const resueltos = await api()
    .get('/api/v1/reportes?estadoId=3')
    .set('Authorization', administrador);
  assert.equal(resueltos.body.datos.length, 4);
  const llantas = await api()
    .get('/api/v1/reportes?buscar=llantas')
    .set('Authorization', administrador);
  assert.equal(llantas.body.datos.length, 2);
  const mal = await api().get('/api/v1/reportes?estadoId=9').set('Authorization', administrador);
  assert.equal(mal.status, 422);
});

test('crear un reporte valida los campos', async () => {
  const res = await api()
    .post('/api/v1/reportes')
    .set('Authorization', ciudadano)
    .send({ latitud: 95, descripcion: 'corta' });
  assert.equal(res.status, 422);
  assert.deepEqual(Object.keys(res.body.errores).sort(), [
    'categoriaId',
    'descripcion',
    'foto',
    'latitud',
    'longitud',
    'zonaId',
  ]);
});

test('una foto que no es imagen se rechaza', async () => {
  const res = await api()
    .post('/api/v1/reportes')
    .set('Authorization', ciudadano)
    .send({ ...NUEVO, foto: 'data:image/png;base64,SG9sYQ==' });
  assert.equal(res.status, 422);
  assert.equal(res.body.campo, 'foto');
});

test('solo el ciudadano crea reportes', async () => {
  const res = await api().post('/api/v1/reportes').set('Authorization', operario).send(NUEVO);
  assert.equal(res.status, 403);
});

test('el ciudadano crea un reporte Pendiente con foto e historial', async () => {
  const res = await api().post('/api/v1/reportes').set('Authorization', ciudadano).send(NUEVO);
  assert.equal(res.status, 201);
  creado = res.body.datos;
  assert.equal(creado.codigo, 'REP-013');
  assert.equal(creado.estadoId, 1);
  assert.match(creado.foto, /^\/uploads\/rep_\d+_[a-f0-9]+\.png$/);
  assert.equal(res.headers.location, '/api/v1/reportes/13');

  const foto = await api().get(creado.foto);
  assert.equal(foto.status, 200);
  assert.equal(foto.headers['content-type'], 'image/png');

  const detalle = await api().get('/api/v1/reportes/13').set('Authorization', ciudadano);
  assert.equal(detalle.body.datos.historial.length, 1);
});

test('el ciudadano no puede ver el reporte de otra persona', async () => {
  const res = await api().get('/api/v1/reportes/2').set('Authorization', ciudadano);
  assert.equal(res.status, 404);
});

test('sin acción de limpieza el reporte no pasa a Resuelto', async () => {
  const proceso = await api()
    .patch('/api/v1/reportes/13/estado')
    .set('Authorization', operario)
    .send({ estadoId: 2 });
  assert.equal(proceso.status, 200);
  const resuelto = await api()
    .patch('/api/v1/reportes/13/estado')
    .set('Authorization', operario)
    .send({ estadoId: 3 });
  assert.equal(resuelto.status, 409);
  assert.match(resuelto.body.mensaje, /Falta una acción de limpieza/);
});

test('una acción Sin_accion tampoco permite resolver', async () => {
  const accion = await api()
    .post('/api/v1/acciones')
    .set('Authorization', operario)
    .send({
      reporteId: 13,
      resultado: 'Sin_accion',
      descripcion: 'No se pudo entrar por la lluvia.',
    });
  assert.equal(accion.status, 201);
  const resuelto = await api()
    .patch('/api/v1/reportes/13/estado')
    .set('Authorization', operario)
    .send({ estadoId: 3 });
  assert.equal(resuelto.status, 409);
});

test('con limpieza total el operario resuelve y queda en el historial', async () => {
  const accion = await api()
    .post('/api/v1/acciones')
    .set('Authorization', operario)
    .send({
      reporteId: 13,
      resultado: 'Limpieza_total',
      descripcion: 'Se recogió todo y se barrió.',
    });
  assert.equal(accion.status, 201);
  assert.equal(accion.body.datos.autor, 'Jorge Salazar');

  const res = await api()
    .patch('/api/v1/reportes/13/estado')
    .set('Authorization', operario)
    .send({ estadoId: 3 });
  assert.equal(res.status, 200);
  assert.equal(res.body.datos.estadoId, 3);
  assert.equal(res.body.datos.operarioId, 1);

  const historial = await api().get('/api/v1/historial').set('Authorization', ciudadano);
  const delReporte = historial.body.datos.filter((cambio) => cambio.reporteId === 13);
  assert.deepEqual(
    delReporte.map((cambio) => cambio.estadoNuevo),
    [1, 2, 3]
  );
  assert.equal(delReporte.at(-1).autor, 'Jorge Salazar');
});

test('las transiciones dependen del rol', async () => {
  const operarioReabre = await api()
    .patch('/api/v1/reportes/13/estado')
    .set('Authorization', operario)
    .send({ estadoId: 2 });
  assert.equal(operarioReabre.status, 409);

  const adminReabre = await api()
    .patch('/api/v1/reportes/13/estado')
    .set('Authorization', administrador)
    .send({ estadoId: 2 });
  assert.equal(adminReabre.status, 200);

  const ciudadanoCambia = await api()
    .patch('/api/v1/reportes/13/estado')
    .set('Authorization', ciudadano)
    .send({ estadoId: 4 });
  assert.equal(ciudadanoCambia.status, 403);
});

test('una acción sobre un reporte cerrado o inexistente se rechaza', async () => {
  const inexistente = await api()
    .post('/api/v1/acciones')
    .set('Authorization', operario)
    .send({
      reporteId: 999,
      resultado: 'Limpieza_total',
      descripcion: 'Prueba de reporte inexistente.',
    });
  assert.equal(inexistente.status, 404);
  const cerrado = await api()
    .post('/api/v1/acciones')
    .set('Authorization', operario)
    .send({
      reporteId: 1,
      resultado: 'Limpieza_total',
      descripcion: 'Prueba sobre reporte resuelto.',
    });
  assert.equal(cerrado.status, 409);
});

test('el ciudadano solo ve las acciones de sus reportes', async () => {
  const res = await api().get('/api/v1/acciones').set('Authorization', ciudadano);
  assert.equal(res.status, 200);
  const reportesPropios = new Set([1, 4, 10, 13]);
  assert.ok(res.body.datos.every((accion) => reportesPropios.has(accion.reporteId)));
});
