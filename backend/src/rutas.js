const { Router } = require('express');
const authRutas = require('./modules/auth/auth.rutas');

// Punto único donde se montan los módulos de la API, todos bajo /api/v1.
const rutas = Router();

rutas.get('/salud', (req, res) => {
  res.json({ exito: true, mensaje: 'API de microbasureros en funcionamiento' });
});

rutas.use('/auth', authRutas);

module.exports = rutas;
