require('dotenv').config();

// Configuración leída una sola vez del archivo .env. Nunca se escriben claves en el código.
const env = Object.freeze({
  entorno: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  db: Object.freeze({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'microbasureros',
  }),
  jwt: Object.freeze({
    secreto: process.env.JWT_SECRET || 'solo-para-desarrollo-cambiar-en-produccion',
    expira: process.env.JWT_EXPIRA || '8h',
  }),
});

if (env.entorno === 'production' && !process.env.JWT_SECRET) {
  throw new Error('Falta JWT_SECRET en el archivo .env');
}

module.exports = env;
