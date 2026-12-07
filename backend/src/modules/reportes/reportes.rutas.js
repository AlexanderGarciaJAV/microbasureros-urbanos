const express = require('express');
const asincrono = require('../../shared/middlewares/asincrono');
const { autenticar, autorizar } = require('../../shared/middlewares/autenticar');
const validar = require('../../shared/middlewares/validar');
const { ROL } = require('../../shared/constantes');
const controlador = require('./reportes.controlador');
const { esquemaCrear, esquemaEstado, esquemaFiltros } = require('./reportes.validacion');

const rutas = express.Router();

// Todas las rutas de reportes exigen sesión.
rutas.use(autenticar);

rutas.get('/', validar(esquemaFiltros, 'query'), asincrono(controlador.listar));
rutas.get('/:id', asincrono(controlador.obtener));
// La foto llega en base64 dentro del JSON: esta ruta acepta hasta 8 MB.
rutas.post(
  '/',
  express.json({ limit: '8mb' }),
  autorizar(ROL.CIUDADANO),
  validar(esquemaCrear),
  asincrono(controlador.crear)
);
rutas.patch(
  '/:id/estado',
  autorizar(ROL.OPERARIO, ROL.ADMINISTRADOR),
  validar(esquemaEstado),
  asincrono(controlador.cambiarEstado)
);

module.exports = rutas;
