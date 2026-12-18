/**
 * router.js — Router ligero hash-based (S-09).
 * Monta y desmonta los módulos de vista, limpia listeners al
 * desmontar y expone una función de limpieza por módulo.
 */

const rutas = new Map();
let limpiezaActual = null;

/**
 * Registra una ruta.
 * @param {string} ruta Ruta hash (ej. '/diagnostico').
 * @param {Function} render Función asíncrona que monta la vista.
 */
export function registrar(ruta, render) {
  rutas.set(ruta, render);
}

/**
 * Navega a una ruta hash.
 * @param {string} ruta
 */
export function navegar(ruta) {
  if (location.hash === `#${ruta}`) resolver();
  else location.hash = `#${ruta}`;
}

/** Registra funciones de limpieza para la vista montada. */
export function alDesmontar(fn) {
  limpiezaActual = fn;
}

/** Resuelve la ruta actual y monta la vista correspondiente. */
export function resolver() {
  const app = document.getElementById('app');
  const crudo = (location.hash || '#/').replace(/^#/, '') || '/';
  const [ruta, queryString = ''] = crudo.split('?');
  const { render, parametros } = buscarRuta(ruta);
  window.__consultaRuta = new URLSearchParams(queryString);

  // Limpieza de la vista anterior (evita fugas de memoria)
  if (typeof limpiezaActual === 'function') {
    try { limpiezaActual(); } catch (e) { /* silencioso */ }
    limpiezaActual = null;
  }

  app.innerHTML = '';
  app.scrollTop = 0;
  window.scrollTo(0, 0);

  Promise.resolve(render(app, parametros)).catch((error) => {
    app.innerHTML = `
      <section class="contenedor seccion">
        <div class="tarjeta">
          <h2>No se pudo cargar este módulo</h2>
          <p style="color:var(--text-muted);margin-top:8px">${String(error.message || error)}</p>
        </div>
      </section>`;
  });

  actualizarEnlacesActivos(ruta);
}

/**
 * Busca la ruta registrada que coincida; soporta un parámetro
 * dinámico de la forma '/ficha/:codigo'.
 */
function buscarRuta(ruta) {
  if (rutas.has(ruta)) return { render: rutas.get(ruta), parametros: null };
  const segmentos = ruta.split('/');
  for (const [clave, render] of rutas.entries()) {
    const plantilla = clave.split('/');
    if (plantilla.length !== segmentos.length) continue;
    let parametros = null;
    const coincide = plantilla.every((s, i) => {
      if (s.startsWith(':')) { parametros = decodeURIComponent(segmentos[i]); return true; }
      return s === segmentos[i];
    });
    if (coincide) return { render, parametros };
  }
  return { render: rutas.get('/'), parametros: null };
}

/** Marca como activo el enlace de navegación actual. */
function actualizarEnlacesActivos(ruta) {
  document.querySelectorAll('.enlaces-nav a').forEach((a) => {
    const destino = a.getAttribute('href').replace(/^#/, '');
    a.classList.toggle('activo', destino === ruta);
  });
}

/** Inicia el router y escucha cambios de hash. */
export function iniciar() {
  window.addEventListener('hashchange', resolver);
  resolver();
}
