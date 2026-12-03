/**
 * modulo.js — M3: Clasificador de Fallas por Síntomas.
 * Envuelve el motor del árbol de decisión y presenta el flujo oficial
 * de atención de la Figura 2 de la memoria técnica.
 */

import { icono } from '../core/icons.js';
import { montarCuestionario } from './arbol-decision.js';

export async function render(app) {
  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('life-buoy')} Clasificador de fallas</span>
        <h2 class="titulo-gradient">Del síntoma a la ficha técnica</h2>
        <p class="entradilla">
          Sigue el flujo oficial de atención del manual (Figura 2): identifica el síntoma, clasifica la falla,
          consulta la ficha técnica y aplica el procedimiento. Puedes retroceder un paso en cualquier momento
          sin perder tus respuestas.
        </p>
      </div>
      <div id="cuestionario-principal"></div>
    </section>`;

  montarCuestionario(app.querySelector('#cuestionario-principal'));
}
