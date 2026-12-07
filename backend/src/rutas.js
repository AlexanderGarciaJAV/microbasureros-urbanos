const { Router } = require('express');
const asincrono = require('./shared/middlewares/asincrono');
const { autenticar } = require('./shared/middlewares/autenticar');
const authRutas = require('./modules/auth/auth.rutas');
const reportesRutas = require('./modules/reportes/reportes.rutas');
const { listarHistorial } = require('./modules/reportes/reportes.controlador');
const accionesRutas = require('./modules/acciones/acciones.rutas');
const zonas = require('./modules/catalogos/zonas');
const categorias = require('./modules/catalogos/categorias');
const consultasRutas = require('./modules/catalogos/consultas.rutas');
const estadisticasRutas = require('./modules/estadisticas/estadisticas.rutas');

// Punto único donde se montan los módulos de la API, todos bajo /api/v1.
const rutas = Router();

rutas.get('/salud', (req, res) => {
  res.json({ exito: true, mensaje: 'API de microbasureros en funcionamiento' });
});

rutas.use('/auth', authRutas);
rutas.use('/reportes', reportesRutas);
rutas.get('/historial', autenticar, asincrono(listarHistorial));
rutas.use('/acciones', accionesRutas);
rutas.use('/zonas', zonas.rutas);
rutas.use('/categorias', categorias.rutas);
rutas.use('/estadisticas', estadisticasRutas);
rutas.use(consultasRutas); // /municipios y /estados

module.exports = rutas;
