// Valores fijos del dominio. Los ids son los de la tabla estado_reporte y coinciden con el frontend.
const ROL = Object.freeze({
  CIUDADANO: 'ciudadano',
  OPERARIO: 'operario',
  ADMINISTRADOR: 'administrador',
});

const ESTADO = Object.freeze({ PENDIENTE: 1, EN_PROCESO: 2, RESUELTO: 3, RECHAZADO: 4 });

const NOMBRE_ESTADO = Object.freeze({
  1: 'Pendiente',
  2: 'En proceso',
  3: 'Resuelto',
  4: 'Rechazado',
});

// Transiciones del plan técnico. Solo el administrador rechaza o reabre un reporte.
const TRANSICIONES = Object.freeze({
  [ROL.OPERARIO]: {
    [ESTADO.PENDIENTE]: [ESTADO.EN_PROCESO],
    [ESTADO.EN_PROCESO]: [ESTADO.RESUELTO],
  },
  [ROL.ADMINISTRADOR]: {
    [ESTADO.PENDIENTE]: [ESTADO.EN_PROCESO, ESTADO.RECHAZADO],
    [ESTADO.EN_PROCESO]: [ESTADO.RESUELTO, ESTADO.RECHAZADO],
    [ESTADO.RESUELTO]: [ESTADO.EN_PROCESO],
  },
});

/**
 * Estados a los que un rol puede mover un reporte desde su estado actual.
 * @param {string} rol
 * @param {number} estadoId
 * @returns {number[]}
 */
const obtenerTransiciones = (rol, estadoId) => TRANSICIONES[rol]?.[estadoId] ?? [];

const RESULTADOS = Object.freeze(['Limpieza_total', 'Limpieza_parcial', 'Sin_accion']);

module.exports = { ROL, ESTADO, NOMBRE_ESTADO, obtenerTransiciones, RESULTADOS };
