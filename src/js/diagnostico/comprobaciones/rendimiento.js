/**
 * rendimiento.js — Pruebas de rendimiento REALES (modo Profundo).
 * Bucles cronometrados con performance.now() y ciclos de frames con
 * requestAnimationFrame. Nunca valores fijos ni aleatorios: cada
 * medición se ejecuta en el momento y se promedian 3 pasadas.
 */

function noDisponible(motivo) {
  return { valor: 'No disponible', estado: 'nodisponible', detalle: motivo };
}

/**
 * HW-05 — Prueba de rendimiento JavaScript.
 * Ejecuta 3 pasadas de un bucle real de 10 millones de iteraciones
 * con operaciones aritméticas y cronometra con performance.now().
 */
export async function hw05() {
  if (!window.performance?.now) return noDisponible('La API performance.now() no está disponible en este navegador.');
  const ITERACIONES = 10_000_000;
  const tiempos = [];
  for (let pasada = 0; pasada < 3; pasada++) {
    const inicio = performance.now();
    let acumulador = 0;
    for (let i = 0; i < ITERACIONES; i++) {
      acumulador += Math.sqrt(i % 1000) * 1.000001;
    }
    const fin = performance.now();
    tiempos.push(fin - inicio);
    if (acumulador === -1) return noDisponible('Error inesperado en la medición.'); // protege el bucle de optimización total
  }
  const promedio = Math.round(tiempos.reduce((a, b) => a + b, 0) / tiempos.length);
  const estado = promedio < 150 ? 'optimo' : (promedio <= 400 ? 'atencion' : 'critico');
  return {
    valor: `${promedio} ms (promedio de 3 pasadas de 10 M de iteraciones)`,
    estado,
    detalle: estado !== 'optimo'
      ? 'Velocidad de cómputo baja: el equipo puede sentirse lento en tareas de oficina.'
      : 'Velocidad de cómputo adecuada para las tareas académicas.',
    fichaVinculada: estado !== 'optimo' ? 'FT-SO-01' : null
  };
}

/**
 * HW-06 — Prueba de rendimiento de render.
 * Mide los FPS reales durante un ciclo de animación de ~2 segundos
 * con requestAnimationFrame.
 */
export async function hw06() {
  if (!window.requestAnimationFrame) return noDisponible('requestAnimationFrame no está disponible en este navegador.');
  const frames = await new Promise((resolver) => {
    let conteo = 0;
    const inicio = performance.now();
    function ciclo() {
      conteo++;
      const transcurrido = performance.now() - inicio;
      if (transcurrido < 2000) requestAnimationFrame(ciclo);
      else resolver(Math.round((conteo / transcurrido) * 1000));
    }
    requestAnimationFrame(ciclo);
  });
  const estado = frames >= 50 ? 'optimo' : (frames >= 30 ? 'atencion' : 'critico');
  return {
    valor: `${frames} FPS medidos durante 2 segundos`,
    estado,
    detalle: estado !== 'optimo'
      ? 'Renderizado lento: puede afectar el uso de aplicaciones con gráficos.'
      : 'Frecuencia de refresco gráfica fluida.',
    fichaVinculada: estado !== 'optimo' ? 'FT-SO-01' : null
  };
}

/**
 * SW-R1 — Prueba de escritura de almacenamiento.
 * Mide la latencia real de escritura de un bloque de datos en el
 * almacenamiento del navegador (Cache API con fallback a localStorage).
 */
export async function swr1() {
  const bloque = 'x'.repeat(1024 * 512); // ~512 KB de datos reales
  let latencia = null;
  try {
    if ('caches' in window) {
      const cache = await caches.open('uepcds-medicion');
      const respuesta = new Response(bloque, { headers: { 'Content-Type': 'text/plain' } });
      const inicio = performance.now();
      await cache.put('medicion-rendimiento', respuesta);
      latencia = performance.now() - inicio;
      await cache.delete('medicion-rendimiento');
    }
  } catch (e) { /* continuar con fallback */ }
  if (latencia === null) {
    try {
      const inicio = performance.now();
      localStorage.setItem('uepcds-medicion', bloque);
      latencia = performance.now() - inicio;
      localStorage.removeItem('uepcds-medicion');
    } catch (e) {
      return noDisponible('El almacenamiento no está disponible para medir (modo privado o cuota bloqueada).');
    }
  }
  const ms = Math.round(latencia);
  const estado = ms < 200 ? 'optimo' : (ms <= 600 ? 'atencion' : 'critico');
  return {
    valor: `${ms} ms de latencia de escritura (bloque de 512 KB)`,
    estado,
    detalle: estado !== 'optimo'
      ? 'Escritura de datos lenta: verifica el espacio libre del disco del equipo.'
      : 'Latencia de escritura de datos adecuada.',
    fichaVinculada: estado !== 'optimo' ? 'FT-SO-01' : null
  };
}

export const RENDIMIENTO = { 'HW-05': hw05, 'HW-06': hw06, 'SW-R1': swr1 };
