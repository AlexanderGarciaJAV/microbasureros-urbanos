const crearCatalogo = require('./crearCatalogo');
const r = require('../../shared/validacion/reglas');

// Zonas de recolección (RF-04). Una zona no se repite en el mismo barrio y municipio.
const plural = (total) => (total === 1 ? '1 reporte' : `${total} reportes`);

module.exports = crearCatalogo({
  tabla: 'zona',
  llave: 'id_zona',
  columnas: { nombre: 'nombre_zona', barrio: 'barrio', municipioId: 'id_municipio' },
  unicos: ['nombre', 'barrio', 'municipioId'],
  esquema: {
    nombre: [r.requerido('Escribe el nombre de la zona.'), r.longitud(3, 100)],
    barrio: [r.requerido('Escribe el barrio.'), r.longitud(3, 100)],
    municipioId: [
      r.requerido('Elige el municipio.'),
      r.enteroPositivo('Elige un municipio de la lista.'),
    ],
  },
  textos: {
    singular: 'La zona',
    plural: 'zonas',
    repetido: 'Ya existe esa zona en el mismo barrio y municipio.',
    enUso: (total) =>
      `No se puede eliminar: tiene ${plural(total)}. Puedes desactivarla para que no aparezca en reportes nuevos.`,
  },
});
