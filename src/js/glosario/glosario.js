/**
 * glosario.js — M9: Glosario (Anexo E digitalizado).
 * Los 9 términos de la Tabla A5 con definiciones de la memoria técnica
 * y buscador instantáneo en tiempo real.
 */

import { datos } from '../core/estado.js';
import { escapar } from '../core/utils.js';
import { icono } from '../core/icons.js';

export async function render(app) {
  const glosario = await datos('glosario.json');

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('book-open')} Anexo E · Glosario</span>
        <h2 class="titulo-gradient">Glosario de términos</h2>
        <p class="entradilla">
          Los ${glosario.terminos.length} términos técnicos del manual con sus definiciones exactas.
          Usa el buscador para encontrarlos en tiempo real.
        </p>
      </div>

      <div class="campo" style="max-width:480px">
        <label for="buscar-termino">Buscar término</label>
        <input type="search" id="buscar-termino" placeholder="Escribe un término (ej. antivirus, diagnóstico)…" autocomplete="off" />
      </div>

      <div id="lista-terminos"></div>
    </section>`;

  const lista = app.querySelector('#lista-terminos');
  const buscador = app.querySelector('#buscar-termino');

  function pintar(filtro = '') {
    const filtroMinuscula = filtro.trim().toLowerCase();
    const encontrados = glosario.terminos.filter((t) =>
      t.termino.toLowerCase().includes(filtroMinuscula) ||
      t.definicion.toLowerCase().includes(filtroMinuscula)
    );

    if (!encontrados.length) {
      lista.innerHTML = `
        <div class="vacio-amable">
          ${icono('search')}
          <h3>Sin resultados para «${escapar(filtro)}»</h3>
          <p>Revisa la escritura del término o consulta la lista completa.</p>
        </div>`;
      return;
    }

    lista.innerHTML = encontrados.map((t) => `
      <article class="tarjeta tarjeta-termino">
        <h3 class="titulo-gradient" style="font-size:1.2rem">${escapar(t.termino)}</h3>
        <p style="max-width:70ch">${escapar(t.definicion)}</p>
        ${t.nota ? `<p class="nota">${icono('info')} ${escapar(t.nota)}</p>` : ''}
      </article>`).join('');
  }

  pintar();
  buscador.addEventListener('input', () => pintar(buscador.value));
}
