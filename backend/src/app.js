const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const rutas = require('./rutas');
const AppError = require('./shared/errors/AppError');
const manejarErrores = require('./shared/middlewares/manejarErrores');

const app = express();

app.disable('x-powered-by'); // no anuncia la tecnología del servidor
app.use(cors({ origin: env.frontendUrl }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/v1', rutas);

app.use((req, res, next) => next(new AppError('La ruta no existe', 404)));
app.use(manejarErrores);

module.exports = app;
