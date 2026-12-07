const r = require('../../shared/validacion/reglas');

// Esquemas de entrada del módulo de autenticación.
const esquemaRegistro = {
  nombre: [r.requerido('Escribe tu nombre.'), r.soloLetras(), r.longitud(2, 80)],
  apellido: [r.requerido('Escribe tu apellido.'), r.soloLetras(), r.longitud(2, 80)],
  correo: [r.requerido('Escribe tu correo.'), r.correo(), r.longitud(5, 120)],
  telefono: [r.telefono()],
  contrasena: [r.requerido('Escribe una contraseña.'), r.longitud(8, 64), r.contrasenaSegura()],
};

const esquemaInicioSesion = {
  correo: [r.requerido('Escribe tu correo.'), r.correo()],
  contrasena: [r.requerido('Escribe tu contraseña.')],
};

module.exports = { esquemaRegistro, esquemaInicioSesion };
