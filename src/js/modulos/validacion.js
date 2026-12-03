/**
 * validacion.js — M8: Validación del Manual (Anexo D digitalizado).
 * Escala 1–5 sobre los 6 criterios de la Tabla A4, con resultados
 * agregados y promedio por criterio (persistencia local).
 */

import { escapar, aviso, fechaCorta } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { leerColeccion, guardarColeccion } from '../core/store.js';

const COLECCION = 'validacion';

/* Los 6 criterios de la Tabla A4 de la memoria técnica. */
const CRITERIOS = [
  'Claridad en la presentación de los contenidos técnicos',
  'Organización de las fallas por categorías',
  'Utilidad de los procedimientos paso a paso',
  'Calidad de los recursos de apoyo (códigos QR y enlaces)',
  'Facilidad de uso del manual dentro del sistema web',
  'Contribución a la solución de fallas en el aula'
];

export async function render(app) {
  const valoraciones = await leerColeccion(COLECCION);

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('star')} Anexo D digitalizado</span>
        <h2 class="titulo-gradient">Validación del manual</h2>
        <p class="entradilla">
          Valora el manual en los 6 criterios del instrumento de validación con una escala de 1 (muy deficiente)
          a 5 (excelente). Tus valoraciones se agregan al resumen y quedan guardadas en este dispositivo.
        </p>
      </div>

      <div class="tarjeta" style="max-width:760px;margin-bottom:32px">
        <h3>Enviar una valoración</h3>
        <div id="criterios">
          ${CRITERIOS.map((criterio, i) => `
            <div class="fila-criterio">
              <div><strong style="font-size:.94rem">${i + 1}. ${escapar(criterio)}</strong></div>
              <div class="escala" data-criterio="${i}" role="group" aria-label="Valoración del criterio ${i + 1} de 1 a 5">
                ${[1, 2, 3, 4, 5].map((v) => `<button type="button" data-valor="${v}" aria-label="${v} de 5">${v}</button>`).join('')}
              </div>
            </div>`).join('')}
        </div>
        <button type="button" class="boton boton-primario" id="btn-enviar" style="margin-top:20px">${icono('check-circle')} Enviar valoración</button>
      </div>

      <div class="cabecera-modulo">
        <h2 class="titulo-gradient">Resumen agregado</h2>
        <p class="entradilla" id="texto-conteo"></p>
      </div>
      <div class="resumen-validacion" id="resumen"></div>
    </section>`;

  const respuestas = {};
  app.querySelectorAll('.escala button').forEach((boton) => {
    boton.addEventListener('click', () => {
      const escala = boton.closest('.escala');
      escala.querySelectorAll('button').forEach((b) => b.classList.remove('seleccionado'));
      boton.classList.add('seleccionado');
      respuestas[escala.dataset.criterio] = Number(boton.dataset.valor);
    });
  });

  app.querySelector('#btn-enviar').addEventListener('click', async () => {
    const completados = Object.keys(respuestas).length;
    if (completados < CRITERIOS.length) {
      aviso(`Faltan criterios por valorar (${completados} de ${CRITERIOS.length}).`);
      return;
    }
    const lista = await leerColeccion(COLECCION);
    lista.push({
      fecha: new Date().toISOString(),
      fechaCorta: fechaCorta(),
      valores: CRITERIOS.map((_, i) => respuestas[String(i)])
    });
    await guardarColeccion(COLECCION, lista);
    aviso('Valoración enviada y guardada en este dispositivo.');
    pintarResumen();
  });

  async function pintarResumen() {
    const lista = await leerColeccion(COLECCION);
    app.querySelector('#texto-conteo').textContent =
      lista.length ? `${lista.length} valoración(es) registrada(s) en este dispositivo.` : 'Aún no hay valoraciones: envía la primera para comenzar el resumen.';

    if (!lista.length) {
      app.querySelector('#resumen').innerHTML = `
        <div class="vacio-amable" style="grid-column:1/-1">
          ${icono('star')}
          <h3>El resumen se construye con valoraciones reales</h3>
          <p>Los docentes y usuarios del manual alimentan este resumen con el instrumento de validación del Anexo D.</p>
        </div>`;
      return;
    }

    app.querySelector('#resumen').innerHTML = CRITERIOS.map((criterio, i) => {
      const valores = lista.map((v) => v.valores[i]).filter((v) => v >= 1);
      const promedio = valores.reduce((a, b) => a + b, 0) / valores.length;
      return `
        <div class="tarjeta tarjeta-criterio">
          <div class="promedio metrica-mono">${promedio.toFixed(2)}</div>
          <div class="nombre">${escapar(criterio)}</div>
          <div class="conteo">escala 1–5 · ${valores.length} valoración(es)</div>
        </div>`;
    }).join('');
  }

  await pintarResumen();
}
