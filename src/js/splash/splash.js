/**
 * splash.js — M0: Splash de identidad.
 * Se ejecuta en CADA carga y recarga: emblema levitando sobre
 * blanco puro con resplandor radial, bloque titular en gradient
 * bold y tarjeta de créditos de la autora. Transición automática
 * a los ~3.8 segundos, con botón «Ingresar» para saltarla.
 * Respeta prefers-reduced-motion (ver componentes.css).
 */

import { meta } from '../core/estado.js';

let temporizador = null;

/** Renderiza el splash dentro del contenedor #splash. */
export function montar() {
  const splash = document.getElementById('splash');
  splash.classList.remove('oculto');
  splash.innerHTML = `
    <div class="splash-contenido">
      <div class="splash-logo-envoltorio">
        <img src="${meta.baseUrl}assets/img/logo.png"
             alt="Emblema institucional de la Unidad Educativa Particular Cristiana Del Salvador"
             class="splash-logo" />
        <div class="splash-sombra" aria-hidden="true"></div>
      </div>
      <p class="splash-institucion">${meta.institucion}</p>
      <h1 class="splash-titulo">${meta.titulo}</h1>
      <div class="splash-credenciales" role="note">
        <p class="linea"><strong>${meta.autora}</strong></p>
        <p class="linea">${meta.curso} — Paralelo «${meta.paralelo}» · Proyecto de grado</p>
        <p class="linea">${meta.ubicacion} · Periodo lectivo ${meta.periodo}</p>
        <p class="linea">Asesora: ${meta.asesora}</p>
      </div>
      <button type="button" class="boton boton-primario splash-ingresar" data-accion="ingresar">
        Ingresar al sistema
      </button>
    </div>`;

  splash.querySelector('[data-accion="ingresar"]').addEventListener('click', cerrar);
  temporizador = setTimeout(cerrar, 3800);
}

/** Cierra el splash con transición suave y libera el temporizador. */
function cerrar() {
  clearTimeout(temporizador);
  const splash = document.getElementById('splash');
  if (!splash || splash.classList.contains('oculto')) return;
  splash.classList.add('oculto');
  setTimeout(() => { splash.style.display = 'none'; }, 550);
}
