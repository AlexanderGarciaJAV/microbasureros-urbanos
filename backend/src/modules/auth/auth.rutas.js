const { Router } = require('express');
const asincrono = require('../../shared/middlewares/asincrono');
const { autenticar } = require('../../shared/middlewares/autenticar');
const limitarIntentos = require('../../shared/middlewares/limitarIntentos');
const validar = require('../../shared/middlewares/validar');
const controlador = require('./auth.controlador');
const { esquemaRegistro, esquemaInicioSesion } = require('./auth.validacion');

const rutas = Router();

// Registro e inicio de sesión son públicos; el perfil exige token.
rutas.post('/registro', validar(esquemaRegistro), asincrono(controlador.registrar));
rutas.post(
  '/login',
  limitarIntentos(),
  validar(esquemaInicioSesion),
  asincrono(controlador.iniciarSesion)
);
rutas.get('/perfil', autenticar, asincrono(controlador.perfil));

module.exports = rutas;
