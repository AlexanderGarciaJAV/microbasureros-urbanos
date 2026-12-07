const r = require('../../shared/validacion/reglas');
const { RESULTADOS } = require('../../shared/constantes');

// Esquemas de entrada del módulo de acciones de limpieza.
const esquemaAccion = {
  reporteId: [r.requerido('Indica el reporte.'), r.enteroPositivo('El reporte no es válido.')],
  resultado: [
    r.requerido('Elige el resultado de la limpieza.'),
    r.unoDe(RESULTADOS, 'El resultado debe ser Limpieza_total, Limpieza_parcial o Sin_accion.'),
  ],
  descripcion: [r.requerido('Describe lo que hiciste.'), r.longitud(10, 500)],
};

const esquemaFiltros = { reporteId: [r.enteroPositivo()] };

module.exports = { esquemaAccion, esquemaFiltros };
