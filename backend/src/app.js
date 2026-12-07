const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const rutas = require('./rutas');
const AppError = require('./shared/errors/AppError');
const { CARPETA: CARPETA_FOTOS } = require('./shared/archivos/fotos');
const manejarErrores = require('./shared/middlewares/manejarErrores');

const app = express();

app.disable('x-powered-by'); // no anuncia la tecnología del servidor
app.use(cors({ origin: env.frontendUrl }));
// Cuerpo JSON de hasta 1 MB. La creación de reportes lee el suyo (con la foto) en su propia ruta.
const leerJson = express.json({ limit: '1mb' });
app.use((req, res, next) =>
  req.method === 'POST' && req.path === '/api/v1/reportes' ? next() : leerJson(req, res, next)
);

// Fotografías de los reportes. nosniff evita que el navegador las interprete como otro tipo.
app.use(
  '/uploads',
  express.static(CARPETA_FOTOS, {
    setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
  })
);

app.use('/api/v1', rutas);

app.use((req, res, next) => next(new AppError('La ruta no existe', 404)));
app.use(manejarErrores);

module.exports = app;
