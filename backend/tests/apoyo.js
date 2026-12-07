// Utilidades compartidas por las pruebas de la API.
// Las pruebas usan una base de datos propia (DB_NAME_PRUEBAS) que se recrea antes de cada archivo.
process.env.DB_NAME = process.env.DB_NAME_PRUEBAS || 'microbasureros_pruebas';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/database');
const { migrar } = require('../src/database/migrar');

const api = () => request(app);

/** Cuentas de demostración sembradas por las migraciones. */
const CUENTAS = {
  ciudadano: { correo: 'laura.martinez@example.com', contrasena: 'Ciudadano123' },
  operario: { correo: 'jorge.salazar@aseo.example.com', contrasena: 'Operario123' },
  administrador: { correo: 'admin@microbasureros.example.com', contrasena: 'Admin12345' },
};

/** Recrea la base de datos de pruebas con los datos iniciales. */
const reiniciarBase = () => migrar({ silencioso: true });

/** Inicia sesión con una cuenta de demostración y devuelve el encabezado Authorization. */
async function tokenDe(rol) {
  const respuesta = await api().post('/api/v1/auth/login').send(CUENTAS[rol]);
  return `Bearer ${respuesta.body.datos.token}`;
}

/** Cierra el pool para que node --test termine. */
const cerrar = () => pool.end();

module.exports = { api, CUENTAS, reiniciarBase, tokenDe, cerrar };
