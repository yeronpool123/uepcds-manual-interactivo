/**
 * utils.js — Utilidades comunes del sistema.
 */

/** Escapa texto para insertarlo de forma segura en HTML. */
export function escapar(texto) {
  if (texto === null || texto === undefined) return '';
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/** Fecha y hora local formateadas en español (Ecuador). */
export function fechaHoraLocal(fecha = new Date()) {
  return new Intl.DateTimeFormat('es-EC', {
    dateStyle: 'full',
    timeStyle: 'medium',
    timeZone: 'America/Guayaquil'
  }).format(fecha);
}

/** Fecha corta para tablas: AAAA-MM-DD. */
export function fechaCorta(fecha = new Date()) {
  const d = new Date(fecha);
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/** Identificador único para registros. */
export function uid() {
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Aviso flotante temporal (sin alert(): accesible y elegante). */
export function aviso(mensaje) {
  const previo = document.querySelector('.aviso-flotante');
  if (previo) previo.remove();
  const el = document.createElement('div');
  el.className = 'aviso-flotante';
  el.setAttribute('role', 'status');
  el.textContent = mensaje;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/** Anima la entrada escalonada de los elementos hijos de un contenedor. */
export function entradaEscalonada(contenedor, retrasoBase = 60) {
  if (!contenedor) return;
  const hijos = contenedor.querySelectorAll(':scope > *');
  hijos.forEach((hijo, i) => {
    hijo.classList.add('entrada-animada');
    hijo.style.animationDelay = `${retrasoBase + i * 90}ms`;
  });
}
