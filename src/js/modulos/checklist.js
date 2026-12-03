/**
 * checklist.js — M7: Lista de Verificación de Diagnóstico (Anexo B).
 * Los 10 ítems exactos de la Tabla A2 como checklist interactiva con
 * progreso y veredicto final. Estado persistente durante la sesión
 * (almacenamiento local).
 */

import { datos } from '../core/estado.js';
import { escapar, aviso } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { leerColeccion, guardarColeccion } from '../core/store.js';

const COLECCION = 'checklist-estado';

export async function render(app) {
  const checklist = await datos('checklist.json');
  const guardado = await leerColeccion(COLECCION);
  const marcas = new Set(guardado[0]?.marcas || []);

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('clipboard-list')} Anexo B digitalizado</span>
        <h2 class="titulo-gradient">Lista de verificación de diagnóstico</h2>
        <p class="entradilla">
          Completa los 10 ítems del manual antes de aplicar cualquier procedimiento de corrección.
          El veredicto final indica si estás listo para proceder o si te falta información clave.
        </p>
      </div>

      <div class="tarjeta" style="max-width:760px">
        <div class="barra-progreso"><div id="barra-checklist"></div></div>
        <p class="metrica-mono" id="texto-progreso" style="font-size:.85rem;color:var(--brand-dark);margin-bottom:16px">0 de 10 ítems completados</p>
        <ul class="lista-checklist" id="lista">
          ${checklist.items.map((item, i) => `
            <li>
              <label>
                <input type="checkbox" data-indice="${i}" ${marcas.has(String(i)) ? 'checked' : ''} />
                <span><strong class="metrica-mono" style="font-size:.82rem;color:var(--brand-primary)">${i + 1}.</strong> ${escapar(item)}</span>
              </label>
            </li>`).join('')}
        </ul>
        <div class="veredicto-checklist veredicto-pendiente" id="veredicto" role="status"></div>
        <div style="display:flex;gap:12px;margin-top:16px;flex-wrap:wrap">
          <a href="#/fichas" class="boton boton-primario">${icono('file-text')} Ir a las fichas técnicas</a>
          <button type="button" class="boton boton-secundario" id="btn-reiniciar">${icono('rotate-ccw')} Reiniciar checklist</button>
        </div>
      </div>
    </section>`;

  const barras = app.querySelector('#barra-checklist');
  const texto = app.querySelector('#texto-progreso');
  const veredicto = app.querySelector('#veredicto');

  function actualizar() {
    const entradas = [...app.querySelectorAll('#lista input[type="checkbox"]')];
    const completados = entradas.filter((e) => e.checked).length;
    barras.style.width = `${(completados / entradas.length) * 100}%`;
    texto.textContent = `${completados} de ${entradas.length} ítems completados`;

    if (completados === entradas.length) {
      veredicto.className = 'veredicto-checklist veredicto-listo';
      veredicto.innerHTML = `${icono('check-circle')} Diagnóstico completo: estás listo para aplicar el procedimiento de la ficha técnica correspondiente.`;
    } else {
      const faltantes = entradas.filter((e) => !e.checked).length;
      veredicto.className = 'veredicto-checklist veredicto-pendiente';
      veredicto.innerHTML = `${icono('alert-triangle')} Completar ${faltantes} ítem(s) faltante(s) antes de aplicar el procedimiento: la información faltante puede ser la evidencia clave para el soporte técnico.`;
    }

    guardarColeccion(COLECCION, [{ marcas: entradas.map((e, i) => e.checked ? String(i) : null).filter(Boolean) }])
      .catch((e) => aviso('No se pudo guardar el estado: ' + e.message));
  }

  app.querySelectorAll('#lista input[type="checkbox"]').forEach((entrada) => {
    entrada.addEventListener('change', actualizar);
  });

  app.querySelector('#btn-reiniciar').addEventListener('click', async () => {
    app.querySelectorAll('#lista input[type="checkbox"]').forEach((e) => { e.checked = false; });
    await guardarColeccion(COLECCION, []);
    actualizar();
    aviso('Checklist reiniciada.');
  });

  actualizar();
}
