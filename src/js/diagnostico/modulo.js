/**
 * modulo.js — M2: Motor de Diagnóstico del Equipo (la identidad del proyecto).
 * Selección de profundidad, escaneo con progreso REAL (avanza solo al
 * completar comprobaciones reales), informe con puntuación y exportación.
 */

import { escapar } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { ejecutarDiagnostico } from './motor-api.js';
import { renderInforme, conectarAccionesInforme, nombreProfundidad } from './informe.js';
import { montarCuestionario } from '../sintomas/arbol-decision.js';
import { datos } from '../core/estado.js';
import { alDesmontar } from '../core/router.js';

const ETIQUETAS = { optimo: 'Óptimo', atencion: 'Atención', critico: 'Crítico', nodisponible: 'No disponible' };
const CLASES = { optimo: 'ok', atencion: 'warn', critico: 'crit', nodisponible: 'na' };

/** Vista principal del módulo M2. */
export async function render(app) {
  const catalogo = await datos('comprobaciones.json');
  const profundidades = catalogo.profundidades;

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('scan-search', 'rotulo-icono')} Módulo de diagnóstico</span>
        <h2 class="titulo-gradient">Qué detectamos en esta computadora</h2>
        <p class="entradilla">
          El sistema ejecuta un análisis real del equipo donde estás usando esta página, mediante las APIs
          de medición del propio navegador. Nada se inventa: cada valor que verás proviene de una medición
          ejecutada en este momento, y lo que el navegador no puede medir se declara honestamente como
          «No disponible» con su motivo técnico.
        </p>
      </div>
      <div class="selector-profundidad" id="selector-profundidad">
        ${['rapido', 'medio', 'profundo'].map((id) => {
          const p = profundidades[id];
          const n = contarComprobaciones(id);
          return `
            <button type="button" class="tarjeta-profundidad" data-modo="${id}">
              <h3>${escapar(p.nombre)}</h3>
              <span class="duracion">${escapar(p.duracion)} · ${n} comprobaciones</span>
              <p>${escapar(p.descripcion)}</p>
              <span class="ir" style="color:var(--brand-dark);font-weight:700;font-size:.84rem;display:inline-flex;align-items:center;gap:6px;margin-top:10px">Iniciar ${icono('arrow-right')}</span>
            </button>`;
        }).join('')}
      </div>
      <div id="zona-escaneo" class="seccion"></div>
    </section>`;

  app.querySelectorAll('[data-modo]').forEach((boton) => {
    boton.addEventListener('click', () => iniciarEscaneo(app, boton.dataset.modo));
  });
}

/** Cuenta las comprobaciones por profundidad desde el catálogo. */
function contarComprobaciones(profundidad) {
  const grupos = { rapido: ['base'], medio: ['base', 'seguridad', 'compat'], profundo: ['base', 'seguridad', 'compat', 'rendimiento'] }[profundidad];
  const conteos = { base: 10, seguridad: 4, compat: 5, rendimiento: 3 };
  return grupos.reduce((total, g) => total + (conteos[g] || 0), 0);
}

/** Inicia el escaneo con progreso real. */
async function iniciarEscaneo(app, modo) {
  const zona = app.querySelector('#zona-escaneo');
  const catalogo = await datos('comprobaciones.json');
  const total = contarComprobaciones(modo);

  zona.innerHTML = `
    <div class="panel-escaneo tarjeta">
      <h3>Escaneando esta computadora — modo ${escapar(nombreProfundidad(modo))}</h3>
      <p style="color:var(--text-muted);font-size:.9rem;margin-top:4px">
        ${escapar(catalogo.profundidades[modo].descripcion)}
      </p>
      <div class="barra-progreso" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="0">
        <div id="barra"></div>
      </div>
      <p id="contador" class="metrica-mono" style="font-size:.85rem;color:var(--brand-dark)">0 de ${total} comprobaciones completadas</p>
      <div class="log-comprobaciones" id="log" aria-live="polite"></div>
    </div>`;

  zona.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const barra = zona.querySelector('#barra');
  const contador = zona.querySelector('#contador');
  const log = zona.querySelector('#log');
  let terminado = false;

  alDesmontar(() => { terminado = true; });

  try {
    const informe = await ejecutarDiagnostico(modo, (c, indice, total_) => {
      if (terminado) return;
      const porcentaje = Math.round((indice / total_) * 100);
      barra.style.width = `${porcentaje}%`;
      barra.closest('.barra-progreso').setAttribute('aria-valuenow', String(indice));
      contador.textContent = `${indice} de ${total_} comprobaciones completadas`;
      const linea = document.createElement('div');
      linea.className = 'linea';
      linea.innerHTML = `
        <span>${c.id} — ${escapar(c.nombre)}</span>
        <span class="${CLASES[c.estado]}">${escapar(c.valor)}</span>`;
      log.appendChild(linea);
      log.scrollTop = log.scrollHeight;
    });

    if (terminado) return;
    renderInformeFinal(app, zona, informe);
  } catch (error) {
    zona.innerHTML = `<div class="tarjeta"><h3>El escaneo no pudo completarse</h3><p style="color:var(--text-muted)">${escapar(String(error.message || error))}</p></div>`;
  }
}

/** Muestra el informe final y, en modo Profundo, el cuestionario guiado. */
function renderInformeFinal(app, zona, informe) {
  zona.innerHTML = `
    <div class="tarjeta" id="informe">
      ${renderInforme(informe)}
    </div>
    ${informe.profundidad === 'profundo' ? `
      <div class="seccion" id="zona-cuestionario">
        <div class="cabecera-modulo">
          <span class="rotulo-seccion">${icono('life-buoy')} Parte del software que el navegador no ve</span>
          <h2 class="titulo-gradient">Cuestionario guiado por síntomas</h2>
          <p class="entradilla">
            Las fallas de Office, antivirus y configuración no siempre son visibles desde el navegador.
            Responde el cuestionario guiado del flujo oficial de atención y el sistema te llevará a la ficha técnica correspondiente.
          </p>
        </div>
        <div id="cuestionario-embebido"></div>
      </div>` : ''}`;

  conectarAccionesInforme(zona, informe);

  if (informe.profundidad === 'profundo') {
    const contenedor = zona.querySelector('#cuestionario-embebido');
    montarCuestionario(contenedor);
  }
}
