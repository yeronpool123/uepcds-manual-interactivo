/**
 * main.js — Punto de entrada del sistema.
 * «Manual Técnico Interactivo para Detección y Corrección de Fallas
 * en Software — UEPCDS». Ensambla la cabecera institucional, el pie,
 * registra las rutas de los 12 módulos y monta el splash (M0).
 */

import { meta } from './js/core/estado.js';
import { escapar } from './js/core/utils.js';
import { icono } from './js/core/icons.js';
import { registrar, iniciar } from './js/core/router.js';
import { montar as montarSplash } from './js/splash/splash.js';

import * as inicio from './js/modulos/inicio.js';
import * as diagnostico from './js/diagnostico/modulo.js';
import * as sintomas from './js/sintomas/modulo.js';
import * as biblioteca from './js/fichas/biblioteca.js';
import * as manualCompleto from './js/manual/visor.js';
import * as registro from './js/registro/tabla.js';
import * as checklist from './js/modulos/checklist.js';
import * as validacion from './js/modulos/validacion.js';
import * as glosario from './js/glosario/glosario.js';
import * as recursos from './js/qr/qr.js';
import * as manual from './js/modulos/acerca.js';

/* --- Cabecera institucional --- */
function montarCabecera() {
  const cabecera = document.getElementById('cabecera');
  cabecera.innerHTML = `
    <nav class="navegacion" aria-label="Navegación principal">
      <a class="marca-nav" href="#/">
        <img src="${meta.baseUrl}assets/img/logo.png" alt="Emblema de la ${escapar(meta.institucion)}" />
        <span class="nombre">${escapar(meta.titulo)}
          <small>${escapar(meta.institucionCorta)} · ${escapar(meta.ubicacion)}</small>
        </span>
      </a>
      <div class="enlaces-nav">
        <a href="#/">Inicio</a>
        <a href="#/manual">Manual</a>
        <a href="#/sintomas">Síntomas</a>
        <a href="#/fichas">Fichas</a>
        <a href="#/registro">Registro</a>
        <a href="#/glosario">Glosario</a>
      </div>
    </nav>`;
}

/* --- Pie institucional --- */
function montarPie() {
  const pie = document.getElementById('pie');
  pie.innerHTML = `
    <div class="pie-contenido">
      <span><strong>${escapar(meta.titulo)}</strong></span>
      <span>${escapar(meta.autora)} · ${escapar(meta.curso)} «${escapar(meta.paralelo)}» · Asesora: ${escapar(meta.asesora)}</span>
      <span>${escapar(meta.institucion)} — ${escapar(meta.ubicacion)}, ${escapar(meta.periodo)}</span>
      <span>${icono('shield-check')} Proyecto de grado · datos locales, sin servidores</span>
    </div>`;
}

/* --- Registro de rutas de los módulos ---
   '/ficha/:codigo' usa el parámetro dinámico soportado por el router.
   Nota: la vista "Manual" (antes Acerca) integra objetivo, flujo y
   retroalimentación. '/manual-completo' conserva el visor del manual
   técnico largo por si se requiere. '/acerca' redirige a '/manual'. */
registrar('/', inicio.render);
registrar('/diagnostico', diagnostico.render);
registrar('/sintomas', sintomas.render);
registrar('/fichas', biblioteca.render);
registrar('/ficha/:codigo', (app, codigo) => biblioteca.renderFicha(app, codigo));
registrar('/manual', manual.render);
registrar('/manual-completo', manualCompleto.render);
registrar('/registro', registro.render);
registrar('/checklist', checklist.render);
registrar('/validacion', validacion.render);
registrar('/glosario', glosario.render);
registrar('/recursos', recursos.render);
registrar('/acerca', manual.render);

/* --- Arranque: splash en cada carga y router --- */
montarCabecera();
montarPie();
montarSplash();
iniciar();

