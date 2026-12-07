const { Router } = require('express');
const asincrono = require('../../shared/middlewares/asincrono');
const { autenticar, autorizar } = require('../../shared/middlewares/autenticar');
const validar = require('../../shared/middlewares/validar');
const { ROL } = require('../../shared/constantes');
const controlador = require('./acciones.controlador');
const { esquemaAccion, esquemaFiltros } = require('./acciones.validacion');

const rutas = Router();
rutas.use(autenticar);

rutas.get('/', validar(esquemaFiltros, 'query'), asincrono(controlador.listar));
// Solo el operario registra acciones de limpieza.
rutas.post('/', autorizar(ROL.OPERARIO), validar(esquemaAccion), asincrono(controlador.registrar));

module.exports = rutas;
