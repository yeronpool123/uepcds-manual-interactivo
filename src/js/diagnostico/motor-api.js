/**
 * motor-api.js — Orquestador del motor de diagnóstico real.
 * Ejecuta la batería de comprobaciones por profundidad (Rápido,
 * Medio, Profundo) y entrega progreso REAL: la barra avanza solo
 * al completarse cada comprobación, nunca con un temporizador.
 */

import { BASE } from './comprobaciones/base.js';
import { COMPAT } from './comprobaciones/compat.js';
import { SEGURIDAD } from './comprobaciones/seguridad.js';
import { RENDIMIENTO } from './comprobaciones/rendimiento.js';
import { calcularPuntuacion } from './puntuacion.js';
import { datos } from '../core/estado.js';

const GRUPOS = {
  base: { funciones: BASE, orden: ['HW-01', 'HW-02', 'HW-03', 'HW-04', 'SW-01', 'SW-02', 'SW-03', 'SW-04', 'SW-05', 'SW-06'] },
  compat: { funciones: COMPAT, orden: ['COMP-01', 'COMP-02', 'COMP-03', 'COMP-04', 'COMP-05'] },
  seguridad: { funciones: SEGURIDAD, orden: ['SEG-01', 'SEG-02', 'SEG-03', 'SEG-04'] },
  rendimiento: { funciones: RENDIMIENTO, orden: ['HW-05', 'HW-06', 'SW-R1'] }
};

/**
 * Devuelve la lista de IDs a ejecutar para una profundidad.
 * @param {'rapido'|'medio'|'profundo'} profundidad
 */
export function idsDeProfundidad(profundidad) {
  if (profundidad === 'rapido') return GRUPOS.base.orden;
  if (profundidad === 'medio') return [...GRUPOS.base.orden, ...GRUPOS.seguridad.orden, ...GRUPOS.compat.orden];
  return [...GRUPOS.base.orden, ...GRUPOS.seguridad.orden, ...GRUPOS.compat.orden, ...GRUPOS.rendimiento.orden];
}

/**
 * Ejecuta el diagnóstico real del equipo donde corre el sistema.
 * @param {'rapido'|'medio'|'profundo'} profundidad
 * @param {Function} alProgreso (id, nombre, resultado, indice, total)
 * @returns {Promise<Object>} informe completo con valores reales.
 */
export async function ejecutarDiagnostico(profundidad, alProgreso = () => {}) {
  const ids = idsDeProfundidad(profundidad);
  const catalogo = await catalogoComprobaciones();
  const resultados = [];
  const indicePorId = new Map(catalogo.map((c) => [c.id, c]));

  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const info = indicePorId.get(id) || { nombre: id, categoria: 'software', api: 'API del navegador' };
    const funcion = (GRUPOS.base.funciones[id] || GRUPOS.compat.funciones[id] || GRUPOS.seguridad.funciones[id] || GRUPOS.rendimiento.funciones[id]);
    let resultado;
    try {
      resultado = await funcion();
    } catch (error) {
      resultado = { valor: 'No disponible', estado: 'nodisponible', detalle: `Error técnico durante la medición: ${String(error.message || error)}` };
    }
    const comprobacion = {
      id,
      nombre: info.nombre,
      categoria: info.categoria,
      api: info.api,
      ...resultado
    };
    resultados.push(comprobacion);
    alProgreso(comprobacion, i + 1, ids.length);
  }

  const { puntuacion, categorias, excluidas } = calcularPuntuacion(resultados);
  return {
    profundidad,
    fecha: new Date(),
    comprobaciones: resultados,
    puntuacion,
    categorias,
    excluidas
  };
}

/** Catálogo auditable de comprobaciones (src/data/comprobaciones.json). */
export function catalogoComprobaciones() {
  return datos('comprobaciones.json').comprobaciones;
}
