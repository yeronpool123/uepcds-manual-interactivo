/**
 * seguridad.js — Comprobaciones de seguridad y red.
 * Mediciones reales; lo no medible queda honestamente declarado.
 */

function noDisponible(motivo) {
  return { valor: 'No disponible', estado: 'nodisponible', detalle: motivo };
}

/** SEG-01 — Conexión cifrada (location.protocol === 'https:'). */
export async function seg01() {
  const https = location.protocol === 'https:';
  return {
    valor: https ? 'HTTPS activo' : `Conexión sin cifrar (${location.protocol})`,
    estado: https ? 'optimo' : 'critico',
    detalle: https
      ? 'El sistema se abrió sobre una conexión cifrada.'
      : 'Abre el sistema mediante HTTPS siempre que sea posible.'
  };
}

/** SEG-02 — Tipo y velocidad de red (navigator.connection). */
export async function seg02() {
  const c = navigator.connection;
  if (!c) return noDisponible('Esta comprobación no está expuesta por este navegador (navigator.connection solo existe en Chrome/Edge).');
  const tipo = c.effectiveType || 'no informado';
  const velocidad = c.downlink !== undefined ? `${c.downlink} Mbps` : 'no informada';
  const valor = `Tipo: ${tipo} · Velocidad estimada: ${velocidad}`;
  const mbps = c.downlink || 0;
  const estado = (tipo === '4g' && mbps >= 10) || mbps >= 10 ? 'optimo' : (tipo === '3g' || mbps >= 2 ? 'atencion' : 'critico');
  return {
    valor,
    estado,
    detalle: 'Estimación real que entrega el navegador sobre la conexión activa.'
  };
}

/** SEG-03 — Estado de la batería (navigator.getBattery), portátiles. */
export async function seg03() {
  if (!navigator.getBattery) return noDisponible('Esta comprobación no está expuesta por este navegador (Battery Status API ausente en Firefox/Safari o equipos de escritorio).');
  const b = await navigator.getBattery();
  const nivel = Math.round(b.level * 100);
  const valor = `${nivel} % · ${b.charging ? 'cargando' : 'sin cargador conectado'}`;
  const estado = b.charging || nivel >= 30 ? 'optimo' : 'atencion';
  return {
    valor,
    estado,
    detalle: nivel < 30 && !b.charging
      ? 'Batería baja en equipo portátil: conecta el cargador para evitar interrupciones.'
      : 'Estado real de la batería informado por el sistema.'
  };
}

/** SEG-04 — Dispositivos multimedia detectados (enumerateDevices, sin permisos). */
export async function seg04() {
  if (!navigator.mediaDevices?.enumerateDevices) return noDisponible('Esta comprobación no está expuesta por este navegador (requiere contexto seguro).');
  const dispositivos = await navigator.mediaDevices.enumerateDevices();
  const conteo = {
    audioinput: dispositivos.filter((d) => d.kind === 'audioinput').length,
    videoinput: dispositivos.filter((d) => d.kind === 'videoinput').length,
    audiooutput: dispositivos.filter((d) => d.kind === 'audiooutput').length
  };
  return {
    valor: `${conteo.audioinput} micrófono(s) · ${conteo.videoinput} cámara(s) · ${conteo.audiooutput} salida(s) de audio`,
    estado: 'optimo',
    detalle: 'Conteo real sin permisos: se listan los dispositivos pero no se accede a ellos ni a sus nombres (privacidad respetada).'
  };
}

export const SEGURIDAD = { 'SEG-01': seg01, 'SEG-02': seg02, 'SEG-03': seg03, 'SEG-04': seg04 };
