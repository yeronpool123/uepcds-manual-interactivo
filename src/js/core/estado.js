/**
 * estado.js — Estado central mínimo (patrón pub/sub) y datos
 * institucionales verificables de la memoria técnica (sección 2).
 */

import fichasJson from '../../data/fichas.json';
import checklistJson from '../../data/checklist.json';
import glosarioJson from '../../data/glosario.json';
import comprobacionesJson from '../../data/comprobaciones.json';
import recursosJson from '../../data/recursos-qr.json';
import arbolJson from '../../data/arbol-sintomas.json';
import metaJson from '../../data/meta.json';

/* Datos institucionales: fuente de la verdad del proyecto. */
export const meta = {
  baseUrl: import.meta.env.BASE_URL || '/',
  titulo: 'Manual Técnico Interactivo para Detección y Corrección de Fallas en Software',
  institucion: 'Unidad Educativa Particular Cristiana Del Salvador',
  institucionCorta: 'UEPCDS',
  conocidaComo: 'Palabra de Dios',
  lema: '«Preparando niños, adolescentes y jóvenes para toda buena obra» — 2da Timoteo 3:17',
  autora: 'Angelyn Lizbeth Lemos Rodríguez',
  curso: '3ro de Bachillerato Técnico en Informática',
  paralelo: 'A',
  asesora: 'Ing. Vanessa Cedeño Rodríguez',
  ubicacion: 'Esmeraldas – Ecuador',
  periodo: '2026 – 2027'
};

/* Estado compartido de la sesión (pub/sub simple). */
const oyentes = new Map();

export const estado = {
  diagnosticoActual: null,   // último informe de diagnóstico de la sesión
  checklistPendiente: true
};

/**
 * Suscribe una función a un evento del estado.
 * @param {string} evento Nombre del evento.
 * @param {Function} fn Oyente.
 */
export function suscribir(evento, fn) {
  if (!oyentes.has(evento)) oyentes.set(evento, new Set());
  oyentes.get(evento).add(fn);
}

/** Publica un evento a todos sus oyentes. */
export function publicar(evento, datos) {
  (oyentes.get(evento) || new Set()).forEach((fn) => fn(datos));
}

/* Caché estática de los JSON de contenido, empaquetados por Vite. */
const CACHE_DATOS = {
  'fichas.json': fichasJson,
  'checklist.json': checklistJson,
  'glosario.json': glosarioJson,
  'comprobaciones.json': comprobacionesJson,
  'recursos-qr.json': recursosJson,
  'arbol-sintomas.json': arbolJson,
  'meta.json': metaJson
};

/** Devuelve un JSON de contenido (módulo de datos versionado en src/data). */
export function datos(nombreArchivo) {
  if (!CACHE_DATOS[nombreArchivo]) throw new Error(`Contenido no registrado: ${nombreArchivo}`);
  return CACHE_DATOS[nombreArchivo];
}
