const r = require('../../shared/validacion/reglas');

// Esquemas de entrada del módulo de reportes.
const esquemaCrear = {
  foto: [r.requerido('Toma o elige una fotografía.')],
  latitud: [r.requerido('Escribe la latitud o toca el mapa.'), r.numeroEntre(-90, 90)],
  longitud: [r.requerido('Escribe la longitud o toca el mapa.'), r.numeroEntre(-180, 180)],
  zonaId: [r.requerido('Elige la zona.'), r.enteroPositivo('Elige una zona de la lista.')],
  categoriaId: [
    r.requerido('Elige el tipo de residuo.'),
    r.enteroPositivo('Elige un tipo de residuo de la lista.'),
  ],
  descripcion: [r.requerido('Cuenta qué encontraste.'), r.longitud(10, 500)],
};

const esquemaEstado = {
  estadoId: [
    r.requerido('Elige el nuevo estado.'),
    r.unoDe([1, 2, 3, 4], 'El estado debe ser 1, 2, 3 o 4.'),
  ],
};

// Filtros de la consulta: todos opcionales.
const esquemaFiltros = {
  estadoId: [r.unoDe(['1', '2', '3', '4'], 'El estado debe ser 1, 2, 3 o 4.')],
  zonaId: [r.enteroPositivo()],
  categoriaId: [r.enteroPositivo()],
  buscar: [r.longitud(1, 100)],
};

module.exports = { esquemaCrear, esquemaEstado, esquemaFiltros };
