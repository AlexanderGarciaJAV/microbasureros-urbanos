const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { api, CUENTAS, reiniciarBase, cerrar } = require('./apoyo');

before(reiniciarBase);
after(cerrar);

test('inicio de sesión correcto devuelve el mensaje de autenticación satisfactoria y un token', async () => {
  const res = await api().post('/api/v1/auth/login').send(CUENTAS.ciudadano);
  assert.equal(res.status, 200);
  assert.equal(res.body.mensaje, 'Autenticación satisfactoria.');
  assert.equal(res.body.datos.usuario.rol, 'ciudadano');
  assert.match(res.body.datos.token, /^[\w-]+\.[\w-]+\.[\w-]+$/);
  assert.equal(res.body.datos.usuario.contrasena_hash, undefined);
});

test('contraseña errada devuelve error en la autenticación (401)', async () => {
  const res = await api()
    .post('/api/v1/auth/login')
    .send({ ...CUENTAS.ciudadano, contrasena: 'Otra1234' });
  assert.equal(res.status, 401);
  assert.equal(res.body.exito, false);
  assert.match(res.body.mensaje, /^Error en la autenticación/);
});

test('correo inexistente devuelve el mismo mensaje que la contraseña errada', async () => {
  const res = await api()
    .post('/api/v1/auth/login')
    .send({ correo: 'nadie@example.com', contrasena: 'Otra1234' });
  assert.equal(res.status, 401);
  assert.match(res.body.mensaje, /no coinciden/);
});

test('operario y administrador inician sesión con su rol', async () => {
  for (const rol of ['operario', 'administrador']) {
    const res = await api().post('/api/v1/auth/login').send(CUENTAS[rol]);
    assert.equal(res.status, 200);
    assert.equal(res.body.datos.usuario.rol, rol);
  }
});

test('el registro valida cada campo y responde 422', async () => {
  const res = await api()
    .post('/api/v1/auth/registro')
    .send({ nombre: 'An4', apellido: '', correo: 'ana@', contrasena: 'corta' });
  assert.equal(res.status, 422);
  assert.deepEqual(Object.keys(res.body.errores).sort(), [
    'apellido',
    'contrasena',
    'correo',
    'nombre',
  ]);
});

test('el registro crea la cuenta, cifra la contraseña y permite iniciar sesión', async () => {
  const nueva = {
    nombre: 'Ana',
    apellido: 'Ríos',
    correo: 'ana.rios@example.com',
    contrasena: 'Segura2026',
  };
  const registro = await api().post('/api/v1/auth/registro').send(nueva);
  assert.equal(registro.status, 201);
  assert.equal(registro.body.datos.usuario.rol, 'ciudadano');

  const login = await api()
    .post('/api/v1/auth/login')
    .send({ correo: nueva.correo, contrasena: nueva.contrasena });
  assert.equal(login.status, 200);
  assert.equal(login.body.mensaje, 'Autenticación satisfactoria.');
});

test('no se registra dos veces el mismo correo (sin importar mayúsculas)', async () => {
  const res = await api()
    .post('/api/v1/auth/registro')
    .send({
      nombre: 'Ana',
      apellido: 'Ríos',
      correo: 'ANA.RIOS@example.com',
      contrasena: 'Segura2026',
    });
  assert.equal(res.status, 409);
  assert.equal(res.body.campo, 'correo');
});

test('el perfil exige un token válido', async () => {
  assert.equal((await api().get('/api/v1/auth/perfil')).status, 401);
  const invalido = await api()
    .get('/api/v1/auth/perfil')
    .set('Authorization', 'Bearer abc.def.ghi');
  assert.equal(invalido.status, 401);

  const login = await api().post('/api/v1/auth/login').send(CUENTAS.operario);
  const res = await api()
    .get('/api/v1/auth/perfil')
    .set('Authorization', `Bearer ${login.body.datos.token}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.datos.usuario.operarioId, 1);
});

test('una ruta inexistente responde 404 con el formato común', async () => {
  const res = await api().get('/api/v1/no-existe');
  assert.equal(res.status, 404);
  assert.equal(res.body.exito, false);
});
