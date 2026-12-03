/**
 * base.js — Comprobaciones del grupo BASE (hardware visible,
 * entorno, navegador y almacenamiento). Todas miden valores REALES
 * mediante APIs del navegador; lo no medible se declara honestamente
 * como «No disponible» con el motivo técnico (regla 8.5).
 */

import { icono } from '../../core/icons.js';

/** Helper: resultado «No disponible» con motivo técnico exacto. */
function noDisponible(motivo) {
  return { valor: 'No disponible', estado: 'nodisponible', detalle: motivo };
}

/** Helper: nombre real del renderizador WebGL (o null). */
function renderizadorWebGL() {
  try {
    const lienzo = document.createElement('canvas');
    const gl = lienzo.getContext('webgl') || lienzo.getContext('experimental-webgl');
    if (!gl) return { gl: null, renderer: null };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    return { gl, renderer: String(renderer || '') };
  } catch (e) {
    return { gl: null, renderer: null };
  }
}

/** Helper: detección del navegador y su versión desde el UA real. */
function detectarNavegador() {
  const ua = navigator.userAgent || '';
  let nombre = 'Desconocido';
  let version = null;
  if (/Edg\//.test(ua)) { nombre = 'Microsoft Edge'; version = ua.match(/Edg\/([\d.]+)/)?.[1]; }
  else if (/OPR\//.test(ua)) { nombre = 'Opera'; version = ua.match(/OPR\/([\d.]+)/)?.[1]; }
  else if (/Chrome\//.test(ua)) { nombre = 'Google Chrome'; version = ua.match(/Chrome\/([\d.]+)/)?.[1]; }
  else if (/Firefox\//.test(ua)) { nombre = 'Mozilla Firefox'; version = ua.match(/Firefox\/([\d.]+)/)?.[1]; }
  else if (/Safari\//.test(ua)) { nombre = 'Safari'; version = ua.match(/Version\/([\d.]+)/)?.[1]; }
  const mayor = version ? parseInt(version.split('.')[0], 10) : null;
  return { nombre, version, mayor };
}

/** HW-01 — Núcleos lógicos de CPU (navigator.hardwareConcurrency). */
export async function hw01() {
  const n = navigator.hardwareConcurrency;
  if (!n) return noDisponible('Esta comprobación no está expuesta por este navegador (navigator.hardwareConcurrency ausente).');
  const valor = `${n} núcleos lógicos`;
  const estado = n >= 4 ? 'optimo' : (n >= 2 ? 'atencion' : 'critico');
  const detalle = n >= 4
    ? 'Capacidad adecuada para multitarea de oficina.'
    : 'Capacidad limitada para ejecutar varias aplicaciones a la vez.';
  return { valor, estado, detalle };
}

/** HW-02 — Memoria del dispositivo, aproximada (navigator.deviceMemory). */
export async function hw02() {
  const m = navigator.deviceMemory;
  if (!m) return noDisponible('Esta comprobación no está expuesta por este navegador (navigator.deviceMemory solo existe en Chrome/Edge).');
  const valor = `${m} GB (aproximado)`;
  const estado = m >= 8 ? 'optimo' : (m >= 4 ? 'atencion' : 'critico');
  return { valor, estado, detalle: 'Valor aproximado que informa el propio navegador.' };
}

/** HW-03 — GPU y renderizador gráfico (WebGL WEBGL_debug_renderer_info). */
export async function hw03() {
  const { gl, renderer } = renderizadorWebGL();
  if (!gl) return { valor: 'Sin WebGL', estado: 'critico', detalle: 'El navegador no pudo crear un contexto WebGL real.' };
  const porSoftware = /swiftshader|llvmpipe|software|basic render/i.test(renderer);
  return {
    valor: renderer || 'Renderizador no identificado',
    estado: porSoftware ? 'atencion' : 'optimo',
    detalle: porSoftware
      ? 'El renderizado se hace por software: causa frecuente de lentitud gráfica.'
      : 'Renderizador acelerado por hardware.',
    fichaVinculada: porSoftware ? 'FT-SO-01' : null
  };
}

/** HW-04 — Resolución y densidad de pantalla (screen + devicePixelRatio). */
export async function hw04() {
  const ancho = screen.width;
  const alto = screen.height;
  const dpr = window.devicePixelRatio || 1;
  const profundidad = screen.colorDepth || 0;
  const valor = `${ancho} × ${alto} px · densidad ${dpr}x · color ${profundidad} bits`;
  const estado = ancho >= 1366 ? 'optimo' : (ancho >= 1024 ? 'atencion' : 'critico');
  return { valor, estado, detalle: 'Resolución real informada por el sistema operativo al navegador.' };
}

/** SW-01 — Almacenamiento disponible vs cuota (navigator.storage.estimate). */
export async function sw01() {
  if (!navigator.storage || !navigator.storage.estimate) {
    return noDisponible('Esta comprobación no está expuesta por este navegador (navigator.storage.estimate ausente).');
  }
  const { usage = 0, quota = 0 } = await navigator.storage.estimate();
  if (!quota) return noDisponible('El navegador no entregó la cuota de almacenamiento en esta sesión.');
  const porcentaje = Math.round((usage / quota) * 100);
  const valor = `${(usage / 1024 / 1024).toFixed(1)} MB usados de ${(quota / 1024 / 1024 / 1024).toFixed(2)} GB (${porcentaje} % de la cuota)`;
  const estado = porcentaje <= 70 ? 'optimo' : (porcentaje <= 90 ? 'atencion' : 'critico');
  return {
    valor,
    estado,
    detalle: porcentaje > 90
      ? 'Uso crítico de la cuota de almacenamiento: se relaciona directamente con la lentitud del equipo.'
      : 'Relación entre el espacio usado y la cuota que el navegador asigna al equipo.',
    fichaVinculada: porcentaje > 70 ? 'FT-SO-01' : null
  };
}

/** SW-02 — Persistencia del almacenamiento (navigator.storage.persisted). */
export async function sw02() {
  if (!navigator.storage || !navigator.storage.persisted) {
    return noDisponible('Esta comprobación no está expuesta por este navegador (navigator.storage.persisted ausente).');
  }
  const persistido = await navigator.storage.persisted();
  return {
    valor: persistido ? 'Almacenamiento persistente concedido' : 'No concedido (solicitable)',
    estado: persistido ? 'optimo' : 'atencion',
    detalle: persistido
      ? 'El navegador no borrará los registros guardados ante presión de espacio.'
      : 'El navegador puede limpiar los datos guardados si necesita espacio.'
  };
}

/** SW-03 — Navegador y versión (UA-CH con fallback a navigator.userAgent). */
export async function sw03() {
  let nombre = 'Desconocido';
  let version = '';
  let motor = null;
  try {
    if (navigator.userAgentData?.getHighEntropyValues) {
      const alta = await navigator.userAgentData.getHighEntropyValues(['fullVersionList', 'platform']);
      const marca = (alta.fullVersionList || []).find((m) => !/Not.A.Brand/i.test(m.brand));
      if (marca) { nombre = marca.brand; version = marca.version; }
    }
  } catch (e) { /* continuar con fallback */ }
  if (nombre === 'Desconocido' || !version) {
    const d = detectarNavegador();
    nombre = d.nombre; version = d.version; motor = d.mayor;
  } else {
    motor = parseInt(String(version).split('.')[0], 10);
  }
  if (!version) return noDisponible('El navegador no expuso una versión identificable en el User-Agent.');
  let estado = 'optimo';
  if (motor !== null) {
    if (/Firefox/i.test(nombre)) estado = motor >= 110 ? 'optimo' : (motor >= 90 ? 'atencion' : 'critico');
    else if (/Safari/i.test(nombre)) estado = motor >= 16 ? 'optimo' : (motor >= 14 ? 'atencion' : 'critico');
    else estado = motor >= 110 ? 'optimo' : (motor >= 90 ? 'atencion' : 'critico');
  }
  return {
    valor: `${nombre} ${version}`,
    estado,
    detalle: estado !== 'optimo'
      ? 'Versión antigua: actualiza el navegador para una compatibilidad completa.'
      : 'Motor de navegador con soporte vigente.'
  };
}

/** SW-04 — Sistema operativo detectado (UA-CH / navigator.userAgent). */
export async function sw04() {
  let plataforma = '';
  try {
    if (navigator.userAgentData?.platform) plataforma = navigator.userAgentData.platform;
  } catch (e) { /* continuar */ }
  const ua = navigator.userAgent || '';
  if (!plataforma) {
    if (/Windows NT 10\.0/.test(ua)) plataforma = /Windows NT 10\.0; Win64/.test(ua) && ua.match(/Chrome\/1[1-9]/) ? 'Windows (10 u 11)' : 'Windows 10';
    else if (/Windows/.test(ua)) plataforma = 'Windows';
    else if (/Mac OS X/.test(ua)) plataforma = 'macOS';
    else if (/Android/.test(ua)) plataforma = 'Android';
    else if (/Linux/.test(ua)) plataforma = 'Linux';
    else if (/CrOS/.test(ua)) plataforma = 'ChromeOS';
  }
  if (!plataforma) return noDisponible('El navegador no expuso el sistema operativo en el User-Agent.');
  const windows10 = /Windows 10/.test(plataforma) && !navigator.userAgentData;
  return {
    valor: plataforma,
    estado: windows10 ? 'critico' : 'optimo',
    detalle: windows10
      ? 'Windows 10 dejó de recibir soporte el 14 de octubre de 2025: planifica con el soporte técnico la actualización del sistema.'
      : 'Sistema operativo detectado con soporte vigente (según el User-Agent).',
    fichaVinculada: windows10 ? 'FT-SO-03' : null
  };
}

/** SW-05 — Cookies habilitadas (navigator.cookieEnabled). */
export async function sw05() {
  const ok = navigator.cookieEnabled;
  return {
    valor: ok ? 'Habilitadas' : 'Deshabilitadas',
    estado: ok ? 'optimo' : 'critico',
    detalle: ok
      ? 'El sistema puede guardar preferencias y registros en este equipo.'
      : 'Sin cookies el sistema no puede guardar preferencias ni registros.'
  };
}

/** SW-06 — Idioma y zona horaria (navigator.language + Intl). */
export async function sw06() {
  const idioma = navigator.language || 'desconocido';
  let zona = 'no identificada';
  try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || 'no identificada'; } catch (e) { /* continuar */ }
  const valor = `${idioma} · zona horaria: ${zona}`;
  const coherente = /^es/i.test(idioma);
  return {
    valor,
    estado: coherente ? 'optimo' : 'atencion',
    detalle: coherente
      ? 'Configuración regional en español, coherente con el contexto institucional.'
      : 'El idioma del navegador no está en español: revisa la configuración regional si afecta el trabajo.'
  };
}

export const BASE = {
  'HW-01': hw01, 'HW-02': hw02, 'HW-03': hw03, 'HW-04': hw04,
  'SW-01': sw01, 'SW-02': sw02, 'SW-03': sw03, 'SW-04': sw04,
  'SW-05': sw05, 'SW-06': sw06
};
