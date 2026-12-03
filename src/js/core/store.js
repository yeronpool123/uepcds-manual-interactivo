/**
 * store.js — Capa única de persistencia (S-13).
 * API uniforme get/set/list/remove sobre IndexedDB con
 * fallback automático a localStorage. Los datos nunca salen
 * del dispositivo (RNF-07).
 */

const NOMBRE_BD = 'uepcds-manual';
const TIENDA = 'datos';
let dbPromesa = null;
let usarFallback = false;

/** Abre (o crea) la base de datos IndexedDB local. */
function abrirBD() {
  if (dbPromesa) return dbPromesa;
  dbPromesa = new Promise((resolver, rechazar) => {
    if (!('indexedDB' in window)) {
      usarFallback = true;
      resolver(null);
      return;
    }
    const peticion = indexedDB.open(NOMBRE_BD, 1);
    peticion.onupgradeneeded = () => {
      const db = peticion.result;
      if (!db.objectStoreNames.contains(TIENDA)) db.createObjectStore(TIENDA);
    };
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => {
      usarFallback = true;
      resolver(null);
    };
  });
  return dbPromesa;
}

/** Envuelve una operación IndexedDB en una promesa. */
function operar(modo, clave, valor = undefined) {
  return abrirBD().then((db) => {
    if (!db) return null; // fallback a localStorage
    return new Promise((resolver, rechazar) => {
      const tx = db.transaction(TIENDA, modo);
      const tienda = tx.objectStore(TIENDA);
      const peticion = modo === 'readonly'
        ? tienda.get(clave)
        : (modo === 'readwrite' && valor === undefined ? tienda.delete(clave) : tienda.put(valor, clave));
      peticion.onsuccess = () => resolver(peticion.result);
      peticion.onerror = () => rechazar(peticion.error);
    });
  });
}

/**
 * Guarda un valor bajo una clave (coleción lógica).
 * @param {string} coleccion Nombre lógico (ej. 'registro-fallas', 'validacion').
 * @param {Array} lista Lista de objetos a guardar.
 */
export async function guardarColeccion(coleccion, lista) {
  try {
    const r = await operar('readwrite', coleccion, lista);
    if (r !== null) return;
  } catch (e) {
    usarFallback = true;
  }
  try {
    localStorage.setItem(`uepcds-${coleccion}`, JSON.stringify(lista));
  } catch (e) {
    throw new Error('El almacenamiento local está lleno o bloqueado (¿modo privado?). No se pudo guardar el registro.');
  }
}

/** Lee una colección; devuelve [] si no existe. */
export async function leerColeccion(coleccion) {
  try {
    const r = await operar('readonly', coleccion);
    if (r !== null && r !== undefined) return r;
  } catch (e) { /* continuar con fallback */ }
  try {
    const bruto = localStorage.getItem(`uepcds-${coleccion}`);
    return bruto ? JSON.parse(bruto) : [];
  } catch (e) {
    return [];
  }
}

/** Elimina una colección completa. */
export async function eliminarColeccion(coleccion) {
  try { await operar('readwrite', coleccion); } catch (e) { /* continuar */ }
  try { localStorage.removeItem(`uepcds-${coleccion}`); } catch (e) { /* continuar */ }
}

/** Borra TODOS los datos locales del sistema (privacidad, S-13). */
export async function borrarTodosLosDatos() {
  const colecciones = ['registro-fallas', 'validacion', 'checklist-estado'];
  for (const c of colecciones) await eliminarColeccion(c);
}
