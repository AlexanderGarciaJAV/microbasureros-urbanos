// Ejecuta las migraciones en orden de nombre (fecha). La primera borra y crea la base de datos,
// por eso este comando deja los datos de prueba como al inicio.
// Uso: npm run db:migrar
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const env = require('../config/env');

const CARPETA = path.join(__dirname, 'migrations');

/**
 * Divide un archivo SQL en sentencias, respetando los bloques DELIMITER del trigger.
 * @param {string} sql
 * @returns {string[]}
 */
function dividirSentencias(sql) {
  const sentencias = [];
  let delimitador = ';';
  let actual = '';
  for (const linea of sql.split(/\r?\n/)) {
    const cambio = linea.match(/^\s*DELIMITER\s+(\S+)/i);
    if (cambio) {
      delimitador = cambio[1];
      continue;
    }
    actual += `${linea}\n`;
    if (linea.trimEnd().endsWith(delimitador)) {
      const sentencia = actual.trim().slice(0, -delimitador.length).trim();
      if (sentencia && !/^(--[^\n]*\n?)+$/.test(sentencia)) sentencias.push(sentencia);
      actual = '';
    }
  }
  return sentencias;
}

/** Aplica todas las migraciones. Devuelve los nombres de los archivos ejecutados. */
async function migrar({ silencioso = false } = {}) {
  const { database, ...servidor } = env.db;
  const conexion = await mysql.createConnection({ ...servidor, charset: 'utf8mb4' });
  const archivos = fs
    .readdirSync(CARPETA)
    .filter((nombre) => nombre.endsWith('.sql'))
    .sort();
  try {
    for (const archivo of archivos) {
      // Permite otra base de datos (por ejemplo la de pruebas) sin tocar los correos de ejemplo.
      const sql = fs
        .readFileSync(path.join(CARPETA, archivo), 'utf8')
        .replace(/(DATABASE(?: IF EXISTS)?|USE)\s+microbasureros\b/g, `$1 ${database}`);
      if (!/CREATE DATABASE/i.test(sql)) await conexion.query(`USE \`${database}\``);
      for (const sentencia of dividirSentencias(sql)) await conexion.query(sentencia);
      if (!silencioso) console.log(`Migración aplicada: ${archivo}`);
    }
  } finally {
    await conexion.end();
  }
  return archivos;
}

if (require.main === module) {
  migrar().catch((error) => {
    console.error(`No se pudo migrar: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { migrar, dividirSentencias };
