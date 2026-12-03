/**
 * arbol-decision.js — Motor de diagnóstico por síntomas (S-11).
 * Modela el flujo de la Figura 2 de la memoria técnica: conduce del
 * síntoma a la ficha técnica. Todo camino termina en un resultado
 * válido (ficha existente o escalado al soporte técnico).
 */

import { datos } from '../core/estado.js';
import { escapar } from '../core/utils.js';
import { icono } from '../core/icons.js';

/**
 * Monta el cuestionario guiado en un contenedor.
 * @param {HTMLElement} contenedor
 * @param {Object} [opciones] { alFinalizar(resultado), alReiniciar() }
 */
export async function montarCuestionario(contenedor, opciones = {}) {
  const arbol = await datos('arbol-sintomas.json');
  let nodoActual = arbol.preguntaInicial;
  const pila = []; // nodos visitados para retroceder
  const respuestas = []; // textos de las respuestas (migas de pan)

  function migasHTML() {
    return respuestas.length
      ? `<div class="migas" aria-label="Camino recorrido">${respuestas.map((r) => `<span>${escapar(r)}</span>`).join('')}</div>`
      : '<div class="migas"><span>Sin respuestas todavía</span></div>';
  }

  function renderNodo() {
    const nodo = arbol.nodos[nodoActual];
    contenedor.innerHTML = `
      <div class="tarjeta panel-sintomas">
        ${migasHTML()}
        <h3 class="titulo-gradient" style="font-size:1.35rem">${escapar(nodo.pregunta)}</h3>
        <p style="color:var(--text-muted);font-size:.9rem;margin-top:6px">${escapar(nodo.ayuda || 'Elige la opción que mejor describe lo que observas en el equipo.')}</p>
        <div class="opciones-sintomas">
          ${nodo.opciones.map((o, i) => `<button type="button" class="opcion-sintoma" data-indice="${i}">${escapar(o.texto)}</button>`).join('')}
        </div>
        ${pila.length ? `<button type="button" class="boton boton-fantasma boton-pequeno" data-accion="retroceder" style="margin-top:16px">${icono('chevron-left')} Retroceder un paso</button>` : ''}
      </div>`;

    contenedor.querySelectorAll('.opcion-sintoma').forEach((boton) => {
      boton.addEventListener('click', () => {
        const opcion = nodo.opciones[Number(boton.dataset.indice)];
        pila.push(nodoActual);
        respuestas.push(opcion.texto);
        avanzar(opcion.siguiente);
      });
    });

    const botonRetroceder = contenedor.querySelector('[data-accion="retroceder"]');
    if (botonRetroceder) {
      botonRetroceder.addEventListener('click', () => {
        nodoActual = pila.pop() || arbol.preguntaInicial;
        respuestas.pop();
        renderNodo();
      });
    }
  }

  function avanzar(siguiente) {
    if (arbol.nodos[siguiente]) {
      nodoActual = siguiente;
      renderNodo();
    } else if (arbol.resultados[siguiente]) {
      renderResultado(arbol.resultados[siguiente]);
    } else {
      // Garantía de cierre: ningún camino termina en vacío.
      contenedor.innerHTML = `
        <div class="tarjeta panel-sintomas">
          <h3 class="titulo-gradient">Rama no reconocida</h3>
          <p style="color:var(--text-muted)">Reinicia el clasificador; si el problema persiste, consulta directamente la biblioteca de fichas.</p>
          <button type="button" class="boton boton-primario" data-accion="reiniciar" style="margin-top:14px">Iniciar de nuevo</button>
        </div>`;
      contenedor.querySelector('[data-accion="reiniciar"]').addEventListener('click', reiniciar);
    }
  }

  function renderResultado(resultado) {
    const fichaHtml = resultado.ficha
      ? `<a href="#/ficha/${resultado.ficha}" class="boton boton-primario">${icono('file-text')} Abrir la ficha ${resultado.ficha}</a>`
      : '';
    const accionEscalado = resultado.accion === 'escalar'
      ? `<div class="aviso-respaldo">${icono('life-buoy')}<div><strong>Escala al soporte técnico especializado.</strong> Registra el caso en el Registro de Fallas con toda la información recopilada: el flujo oficial de atención indica que los casos que persisten o se repiten en varios equipos deben ser atendidos por el personal especializado.</div></div>`
      : '';
    contenedor.innerHTML = `
      <div class="tarjeta panel-sintomas">
        ${migasHTML()}
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
          <span style="color:var(--brand-primary)">${icono('check-circle')}</span>
          <h3 class="titulo-gradient" style="font-size:1.3rem">Resultado del clasificador</h3>
        </div>
        <p style="font-size:.98rem">${escapar(resultado.resumen)}</p>
        ${accionEscalado}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px">
          ${fichaHtml}
          <a href="#/checklist" class="boton boton-secundario">${icono('clipboard-list')} Completar la checklist de diagnóstico</a>
          <a href="#/registro" class="boton boton-fantasma">${icono('plus')} Registrar el caso</a>
        </div>
        <button type="button" class="boton boton-fantasma boton-pequeno" data-accion="reiniciar" style="margin-top:16px">${icono('rotate-ccw')} Iniciar de nuevo</button>
      </div>`;

    contenedor.querySelector('[data-accion="reiniciar"]').addEventListener('click', reiniciar);
    if (typeof opciones.alFinalizar === 'function') opciones.alFinalizar(resultado);
  }

  function reiniciar() {
    pila.length = 0;
    respuestas.length = 0;
    nodoActual = arbol.preguntaInicial;
    renderNodo();
    if (typeof opciones.alReiniciar === 'function') opciones.alReiniciar();
  }

  renderNodo();
}
