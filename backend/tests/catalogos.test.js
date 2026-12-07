const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { api, reiniciarBase, tokenDe, cerrar } = require('./apoyo');

let ciudadano;
let administrador;

before(async () => {
  await reiniciarBase();
  [ciudadano, administrador] = await Promise.all(['ciudadano', 'administrador'].map(tokenDe));
});
after(cerrar);

test('el administrador lista las 7 zonas y los municipios', async () => {
  const zonas = await api().get('/api/v1/zonas').set('Authorization', administrador);
  assert.equal(zonas.status, 200);
  assert.equal(zonas.body.datos.length, 7);
  assert.deepEqual(Object.keys(zonas.body.datos[0]).sort(), [
    'activo',
    'barrio',
    'id',
    'municipioId',
    'nombre',
  ]);
  const municipios = await api().get('/api/v1/municipios').set('Authorization', ciudadano);
  assert.equal(municipios.body.datos.length, 3);
  const estados = await api().get('/api/v1/estados').set('Authorization', ciudadano);
  assert.deepEqual(
    estados.body.datos.map((estado) => estado.nombre),
    ['Pendiente', 'En proceso', 'Resuelto', 'Rechazado']
  );
});

test('solo el administrador modifica catálogos', async () => {
  const res = await api()
    .post('/api/v1/zonas')
    .set('Authorization', ciudadano)
    .send({ nombre: 'Zona Verde', barrio: 'Las Palmas', municipioId: 1 });
  assert.equal(res.status, 403);
});

test('crear una zona valida los campos y detecta duplicados sin importar tildes', async () => {
  const vacia = await api().post('/api/v1/zonas').set('Authorization', administrador).send({});
  assert.equal(vacia.status, 422);
  assert.deepEqual(Object.keys(vacia.body.errores).sort(), ['barrio', 'municipioId', 'nombre']);

  const repetida = await api()
    .post('/api/v1/zonas')
    .set('Authorization', administrador)
    .send({ nombre: 'zona centro', barrio: 'CENTRO', municipioId: 1 });
  assert.equal(repetida.status, 409);
  assert.equal(repetida.body.mensaje, 'Ya existe esa zona en el mismo barrio y municipio.');
});

test('agregar, editar y eliminar una zona sin reportes', async () => {
  const creada = await api()
    .post('/api/v1/zonas')
    .set('Authorization', administrador)
    .send({ nombre: 'Zona Verde', barrio: 'Las Palmas', municipioId: 1 });
  assert.equal(creada.status, 201);
  const { id } = creada.body.datos;
  assert.equal(creada.body.datos.activo, true);

  const lista = await api().get('/api/v1/zonas').set('Authorization', administrador);
  assert.equal(lista.body.datos.length, 8);

  const editada = await api()
    .put(`/api/v1/zonas/${id}`)
    .set('Authorization', administrador)
    .send({ nombre: 'Zona Verde Norte', barrio: 'Las Palmas', municipioId: 1 });
  assert.equal(editada.body.datos.nombre, 'Zona Verde Norte');

  const eliminada = await api().delete(`/api/v1/zonas/${id}`).set('Authorization', administrador);
  assert.equal(eliminada.status, 200);
  const otraVez = await api().delete(`/api/v1/zonas/${id}`).set('Authorization', administrador);
  assert.equal(otraVez.status, 404);
});

test('una zona con reportes no se elimina, pero se puede desactivar', async () => {
  const eliminar = await api().delete('/api/v1/zonas/2').set('Authorization', administrador);
  assert.equal(eliminar.status, 409);
  assert.match(eliminar.body.mensaje, /tiene 3 reportes\. Puedes desactivarla/);

  const desactivar = await api()
    .patch('/api/v1/zonas/2/activo')
    .set('Authorization', administrador)
    .send({ activo: false });
  assert.equal(desactivar.status, 200);
  assert.equal(desactivar.body.datos.activo, false);
});

test('el ciudadano no ve la zona inactiva ni puede reportar en ella', async () => {
  const zonas = await api().get('/api/v1/zonas').set('Authorization', ciudadano);
  assert.ok(zonas.body.datos.every((zona) => zona.id !== 2));

  const reporte = await api().post('/api/v1/reportes').set('Authorization', ciudadano).send({
    foto: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    latitud: 7.76,
    longitud: -73.39,
    zonaId: 2,
    categoriaId: 1,
    descripcion: 'Reporte en una zona que ya no está activa.',
  });
  assert.equal(reporte.status, 422);
  assert.equal(reporte.body.campo, 'zonaId');
});

test('categorías: el nombre es único y el estado activo se valida', async () => {
  const repetida = await api()
    .post('/api/v1/categorias')
    .set('Authorization', administrador)
    .send({ nombre: 'LLANTAS' });
  assert.equal(repetida.status, 409);

  const nueva = await api()
    .post('/api/v1/categorias')
    .set('Authorization', administrador)
    .send({ nombre: 'Aceites usados', descripcion: 'Aceite de cocina y de motor' });
  assert.equal(nueva.status, 201);

  const malActivo = await api()
    .patch(`/api/v1/categorias/${nueva.body.datos.id}/activo`)
    .set('Authorization', administrador)
    .send({ activo: 'no' });
  assert.equal(malActivo.status, 422);
});

test('las estadísticas cuentan los reportes por estado, zona y categoría', async () => {
  const sinPermiso = await api().get('/api/v1/estadisticas').set('Authorization', ciudadano);
  assert.equal(sinPermiso.status, 403);

  const res = await api().get('/api/v1/estadisticas').set('Authorization', administrador);
  assert.equal(res.status, 200);
  const datos = res.body.datos;
  assert.equal(datos.total, 12);
  assert.equal(datos.resueltos, 4);
  assert.equal(datos.porcentajeResueltos, 33);
  assert.equal(
    datos.porEstado.reduce((suma, estado) => suma + estado.total, 0),
    12
  );
  assert.equal(datos.porZona[0].nombre, 'Zona Centro');
  assert.equal(datos.porZona[0].total, 4);
});
