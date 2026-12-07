const crearCatalogo = require('./crearCatalogo');
const r = require('../../shared/validacion/reglas');

// Tipos de residuo (RF-04). El nombre es único.
const plural = (total) => (total === 1 ? '1 reporte' : `${total} reportes`);

module.exports = crearCatalogo({
  tabla: 'categoria',
  llave: 'id_categoria',
  columnas: { nombre: 'nombre_categoria', descripcion: 'descripcion' },
  unicos: ['nombre'],
  esquema: {
    nombre: [r.requerido('Escribe el nombre del tipo de residuo.'), r.longitud(3, 80)],
    descripcion: [r.longitud(0, 300)],
  },
  textos: {
    singular: 'La categoría',
    plural: 'categorías',
    repetido: 'Ya existe una categoría con ese nombre.',
    enUso: (total) =>
      `No se puede eliminar: tiene ${plural(total)}. Puedes desactivarla para que no aparezca en reportes nuevos.`,
  },
});
