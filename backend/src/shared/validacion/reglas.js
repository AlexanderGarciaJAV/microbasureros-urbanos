// Reglas de validación reutilizables. Cada regla recibe el valor y devuelve
// el mensaje de error, o null si el valor es correcto. Son las mismas del frontend.

const vacio = (valor) => valor === undefined || valor === null || String(valor).trim() === '';

const requerido =
  (mensaje = 'Este campo es obligatorio.') =>
  (valor) =>
    vacio(valor) ? mensaje : null;

const correo = () => (valor) =>
  vacio(valor) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(valor).trim())
    ? null
    : 'Revisa el correo. Ejemplo: nombre@dominio.com';

const longitud = (minimo, maximo) => (valor) => {
  if (vacio(valor)) return null;
  const total = String(valor).trim().length;
  if (total < minimo) return `Escribe al menos ${minimo} caracteres (llevas ${total}).`;
  if (total > maximo) return `Escribe máximo ${maximo} caracteres (llevas ${total}).`;
  return null;
};

const soloLetras = () => (valor) =>
  vacio(valor) || /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]+$/.test(String(valor).trim())
    ? null
    : 'Usa solo letras, sin números ni símbolos.';

const telefono = () => (valor) =>
  vacio(valor) || /^[0-9]{7,15}$/.test(String(valor))
    ? null
    : 'Escribe entre 7 y 15 dígitos, sin espacios.';

const contrasenaSegura = () => (valor) =>
  vacio(valor) || (/[A-Za-z]/.test(valor) && /[0-9]/.test(valor))
    ? null
    : 'La contraseña debe tener letras y números.';

const numeroEntre = (minimo, maximo) => (valor) => {
  if (vacio(valor)) return null;
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= minimo && numero <= maximo
    ? null
    : `Escribe un número entre ${minimo} y ${maximo}.`;
};

const enteroPositivo =
  (mensaje = 'Debe ser un número entero mayor que cero.') =>
  (valor) =>
    vacio(valor) || (Number.isInteger(Number(valor)) && Number(valor) > 0) ? null : mensaje;

const unoDe = (opciones, mensaje) => (valor) =>
  vacio(valor) || opciones.includes(valor) ? null : mensaje;

const booleano = () => (valor) =>
  typeof valor === 'boolean' ? null : 'Debe ser verdadero o falso.';

/**
 * Valida un objeto con un esquema { campo: [reglas] }.
 * @returns {object} errores por campo; vacío si todo está bien.
 */
function validarObjeto(datos, esquema) {
  const errores = {};
  for (const [campo, reglas] of Object.entries(esquema)) {
    for (const regla of reglas) {
      const mensaje = regla(datos?.[campo]);
      if (mensaje) {
        errores[campo] = mensaje;
        break; // un mensaje por campo: el primero que falla
      }
    }
  }
  return errores;
}

module.exports = {
  vacio,
  requerido,
  correo,
  longitud,
  soloLetras,
  telefono,
  contrasenaSegura,
  numeroEntre,
  enteroPositivo,
  unoDe,
  booleano,
  validarObjeto,
};
