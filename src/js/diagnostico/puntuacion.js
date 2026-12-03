/**
 * puntuacion.js — Fórmula pública de la puntuación de salud (0–100).
 *
 * Fórmula mostrada en el informe:
 *  · Cada comprobación aporta según su estado: Óptimo = 100, Atención = 50,
 *    Crítico = 0. «No disponible» queda EXCLUIDA del promedio.
 *  · Se promedia por categoría y se pondera:
 *    hardware 30 % · software/almacenamiento 35 % · seguridad y red 20 %
 *    compatibilidad 15 %.
 *  · Si una categoría no tiene comprobaciones disponibles en el
 *    navegador actual, su peso se redistribuye proporcionalmente entre
 *    las categorías con datos (transparencia en el informe).
 */

export const PESOS = {
  hardware: 0.30,
  software: 0.35,
  seguridad: 0.20,
  compatibilidad: 0.15
};

const PUNTOS_ESTADO = { optimo: 100, atencion: 50, critico: 0 };

/**
 * Calcula la puntuación de salud a partir de la lista de comprobaciones.
 * @param {Array} lista Comprobaciones con {categoria, estado}.
 * @returns {{puntuacion: number, categorias: Object, excluidas: number}}
 */
export function calcularPuntuacion(lista) {
  const categorias = {};
  let excluidas = 0;

  for (const c of lista) {
    if (c.estado === 'nodisponible') { excluidas++; continue; }
    if (!categorias[c.categoria]) categorias[c.categoria] = { suma: 0, conteo: 0 };
    categorias[c.categoria].suma += PUNTOS_ESTADO[c.estado] ?? 0;
    categorias[c.categoria].conteo++;
  }

  let puntajeBruto = 0;
  let pesoTotal = 0;
  for (const [categoria, datos] of Object.entries(categorias)) {
    const peso = PESOS[categoria] ?? 0;
    if (peso === 0) continue;
    puntajeBruto += (datos.suma / datos.conteo) * peso;
    pesoTotal += peso;
  }

  // Redistribución proporcional si faltan categorías completas
  const puntuacion = pesoTotal > 0 ? Math.round(puntajeBruto / pesoTotal) : 0;
  return { puntuacion, categorias, excluidas };
}
