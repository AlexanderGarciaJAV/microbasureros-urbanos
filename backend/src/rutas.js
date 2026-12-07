const { Router } = require('express');
const asincrono = require('./shared/middlewares/asincrono');
const { autenticar } = require('./shared/middlewares/autenticar');
const authRutas = require('./modules/auth/auth.rutas');
const reportesRutas = require('./modules/reportes/reportes.rutas');
const { listarHistorial } = require('./modules/reportes/reportes.controlador');
const accionesRutas = require('./modules/acciones/acciones.rutas');

// Punto único donde se montan los módulos de la API, todos bajo /api/v1.
const rutas = Router();

rutas.get('/salud', (req, res) => {
  res.json({ exito: true, mensaje: 'API de microbasureros en funcionamiento' });
});

rutas.use('/auth', authRutas);
rutas.use('/reportes', reportesRutas);
rutas.get('/historial', autenticar, asincrono(listarHistorial));
rutas.use('/acciones', accionesRutas);

module.exports = rutas;
