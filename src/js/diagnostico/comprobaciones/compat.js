/**
 * compat.js — Comprobaciones de compatibilidad con estándares web
 * modernos. Detección real de características, resultados honestos.
 */

/** Helper: resultado «No disponible». */
function noDisponible(motivo) {
  return { valor: 'No disponible', estado: 'nodisponible', detalle: motivo };
}

/** COMP-01 — Soporte WebAssembly ('WebAssembly' in window). */
export async function comp01() {
  const soportado = 'WebAssembly' in window;
  return {
    valor: soportado ? 'Soportado' : 'No soportado',
    estado: soportado ? 'optimo' : 'critico',
    detalle: soportado
      ? 'El motor de este navegador soporta ejecución de WebAssembly.'
      : 'El navegador no soporta WebAssembly: aplicaciones modernas pueden fallar.'
  };
}

/** COMP-02 — Soporte WebGL2 (creación real de contexto). */
export async function comp02() {
  let ok = false;
  try {
    const lienzo = document.createElement('canvas');
    ok = Boolean(lienzo.getContext('webgl2'));
  } catch (e) { ok = false; }
  return {
    valor: ok ? 'Soportado' : 'No soportado',
    estado: ok ? 'optimo' : 'critico',
    detalle: ok
      ? 'Se creó un contexto WebGL2 real en este navegador.'
      : 'No se pudo crear un contexto WebGL2 en este navegador.'
  };
}

/** COMP-03 — WebGPU / WebCodecs / Service Worker (detección de características). */
export async function comp03() {
  const caracteristicas = [
    { nombre: 'WebGPU', soporte: 'gpu' in navigator },
    { nombre: 'WebCodecs', soporte: 'WebCodecs' in window },
    { nombre: 'Service Worker', soporte: 'serviceWorker' in navigator }
  ];
  const activas = caracteristicas.filter((c) => c.soporte).map((c) => c.nombre);
  const n = activas.length;
  const estado = n >= 2 ? 'optimo' : (n === 1 ? 'atencion' : 'critico');
  return {
    valor: n > 0 ? `${activas.join(', ')} (${n} de 3)` : 'Ninguna soportada (0 de 3)',
    estado,
    detalle: 'Compatibilidad con estándares web modernos detectada en tiempo real.'
  };
}

/** COMP-04 — Bloqueador de contenido (sonda de recurso estándar). */
export async function comp04() {
  const sonda = document.createElement('div');
  sonda.className = 'adsbox ad-banner advert pub_300x250';
  sonda.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:300px;height:250px;';
  sonda.setAttribute('aria-hidden', 'true');
  document.body.appendChild(sonda);
  await new Promise((r) => setTimeout(r, 180));
  const bloqueado = sonda.offsetHeight === 0 || sonda.clientHeight === 0 || getComputedStyle(sonda).display === 'none';
  sonda.remove();
  return {
    valor: bloqueado ? 'Posible bloqueador activo' : 'Sin bloqueo de contenido detectado',
    estado: bloqueado ? 'atencion' : 'optimo',
    detalle: bloqueado
      ? 'Un bloqueador de contenido está activo: resultado informativo, algunos recursos educativos pueden verse afectados.'
      : 'Resultado informativo: no se detectaron bloqueadores en este navegador.'
  };
}

/** COMP-05 — Privacidad y configuración del navegador (doNotTrack, ventanas emergentes). */
export async function comp05() {
  const dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1';
  let popups = 'no verificable';
  try {
    const ventana = window.open('', '', 'width=100,height=100,left=9999,top=9999');
    if (ventana) { popups = 'permitidas'; ventana.close(); }
    else popups = 'bloqueadas';
  } catch (e) { popups = 'bloqueadas'; }
  return {
    valor: `Señal de no rastreo: ${dnt ? 'activada' : 'no activada'} · Ventanas emergentes: ${popups}`,
    estado: 'optimo',
    detalle: 'Resultado informativo de configuración de privacidad: no constituye una falla.'
  };
}

export const COMPAT = { 'COMP-01': comp01, 'COMP-02': comp02, 'COMP-03': comp03, 'COMP-04': comp04, 'COMP-05': comp05 };
