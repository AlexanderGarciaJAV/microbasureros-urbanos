const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const AppError = require('../errors/AppError');

// Carpeta pública de fotografías. En la base de datos solo se guarda la ruta /uploads/...
const CARPETA = path.join(__dirname, '..', '..', '..', 'uploads');
const PESO_MAXIMO = 5 * 1024 * 1024; // 5 MB

// Firma de los primeros bytes: se confía en el contenido, no en lo que diga el cliente.
const FIRMAS = [
  { extension: 'jpg', bytes: [0xff, 0xd8, 0xff] },
  { extension: 'png', bytes: [0x89, 0x50, 0x4e, 0x47] },
];

/**
 * Guarda una fotografía enviada como data URL (data:image/jpeg;base64,...).
 * @param {string} dataUrl
 * @returns {string} ruta pública, por ejemplo /uploads/rep_1733540000000_ab12cd.jpg
 * @throws {AppError} 422 si no es JPG o PNG, 413 si pesa más de 5 MB
 */
function guardarFoto(dataUrl) {
  const partes = /^data:image\/(jpeg|jpg|png);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!partes) {
    throw new AppError('Ese archivo no sirve. Usa una imagen JPG o PNG.', 422, { campo: 'foto' });
  }
  const contenido = Buffer.from(partes[2], 'base64');
  if (contenido.length > PESO_MAXIMO) {
    throw new AppError('La foto pesa más de 5 MB. Elige otra o redúcela.', 413, { campo: 'foto' });
  }
  const tipo = FIRMAS.find(({ bytes }) => bytes.every((byte, i) => contenido[i] === byte));
  if (!tipo) {
    throw new AppError('Ese archivo no sirve. Usa una imagen JPG o PNG.', 422, { campo: 'foto' });
  }
  const nombre = `rep_${Date.now()}_${crypto.randomBytes(3).toString('hex')}.${tipo.extension}`;
  fs.mkdirSync(CARPETA, { recursive: true });
  fs.writeFileSync(path.join(CARPETA, nombre), contenido);
  return `/uploads/${nombre}`;
}

/** Borra una foto guardada (se usa si la transacción del reporte falla). */
function borrarFoto(ruta) {
  if (ruta) fs.rmSync(path.join(CARPETA, path.basename(ruta)), { force: true });
}

/** Devuelve la ruta solo si el archivo existe; los datos de prueba no traen imágenes. */
const fotoDisponible = (ruta) =>
  ruta && fs.existsSync(path.join(CARPETA, path.basename(ruta))) ? ruta : null;

module.exports = { guardarFoto, borrarFoto, fotoDisponible, CARPETA };
