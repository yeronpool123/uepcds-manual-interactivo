/**
 * acerca.js — M11: Acerca del Proyecto.
 * Ficha institucional con trazabilidad total a la sección 2 del encargo:
 * créditos, objetivo general, flujo de atención (Figura 2) renderizado
 * como diagrama, categorías (Tabla 1), supuestos honestos y
 * recomendaciones, con opción de borrar los datos locales (privacidad).
 */

import { meta } from '../core/estado.js';
import { datos } from '../core/estado.js';
import { escapar, aviso } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { borrarTodosLosDatos } from '../core/store.js';

export async function render(app) {
  const { categorias, objetivoGeneral, objetivosEspecificos, flujoAtencion, referenciasAcademicas, tipoTrabajo, lineaInvestigacion, campoAccion } = await datos('meta.json');

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('graduation-cap')} Acerca del proyecto</span>
        <h2 class="titulo-gradient">${escapar(meta.titulo)}</h2>
        <p class="entradilla">${escapar(tipoTrabajo)}</p>
      </div>

      <div class="tarjeta" style="display:flex;gap:24px;flex-wrap:wrap;align-items:center">
        <img src="${meta.baseUrl}assets/img/logo.png" alt="Emblema de la ${escapar(meta.institucion)}" style="width:96px;height:96px;border-radius:50%" />
        <div style="flex:1;min-width:260px">
          <p style="font-family:var(--fuente-titulos);font-weight:800;font-size:1.1rem">${escapar(meta.institucion)}</p>
          <p style="color:var(--text-muted);font-size:.92rem">«${escapar(meta.conocidaComo)}» — ${escapar(meta.lema)}</p>
          <p style="color:var(--text-muted);font-size:.92rem;margin-top:6px">
            <strong style="color:var(--text-main)">${escapar(meta.autora)}</strong> — ${escapar(meta.curso)}, Paralelo «${escapar(meta.paralelo)}»<br>
            Asesora: ${escapar(meta.asesora)} · ${escapar(meta.ubicacion)} · ${escapar(meta.periodo)}
          </p>
        </div>
      </div>

      <div class="ficha-seccion">
        <h3 class="titulo-gradient">${icono('activity')} Objetivo general</h3>
        <p>${escapar(objetivoGeneral)}</p>
        <h3 class="titulo-gradient" style="margin-top:20px">${icono('file-text')} Objetivos específicos</h3>
        <ol style="padding-left:22px;max-width:70ch">
          ${objetivosEspecificos.map((o) => `<li style="margin-bottom:8px">${escapar(o)}</li>`).join('')}
        </ol>
        <p style="margin-top:14px"><strong>Línea de investigación:</strong> ${escapar(lineaInvestigacion)}<br>
           <strong>Área / campo de acción:</strong> ${escapar(campoAccion)}</p>
      </div>

      <div class="ficha-seccion">
        <h3 class="titulo-gradient">${icono('arrow-right')} Flujo de atención (Figura 2)</h3>
        <div class="diagrama-flujo" style="margin-top:14px;max-width:680px">
          ${flujoAtencion.map((nodo, i) => `
            ${i > 0 ? '<div class="conector-flujo" aria-hidden="true"></div>' : ''}
            <div class="nodo-flujo ${nodo.paso === 5 ? 'decision-flujo' : ''}">
              <span class="numero">${nodo.paso === 0 ? icono('search') : nodo.paso}</span>
              <div><strong>${escapar(nodo.titulo)}</strong><span>${escapar(nodo.detalle)}</span></div>
            </div>`).join('')}
          <div class="ramas-flujo">
            <div class="rama-flujo rama-si"><strong>SÍ — SE RESOLVIÓ</strong>Registrar el caso en el Registro de Fallas y aplicar las medidas de prevención de la ficha.</div>
            <div class="rama-flujo rama-no"><strong>NO — PERSISTE</strong>Escalar al personal de soporte técnico especializado con toda la información recopilada.</div>
          </div>
        </div>
      </div>

      <div class="ficha-seccion">
        <h3 class="titulo-gradient">${icono('file-text')} Categorías de fallas (Tabla 1)</h3>
        <div style="overflow-x:auto">
          <table class="tabla-comprobaciones">
            <thead><tr><th>Categoría</th><th>Ejemplos de fallas</th><th>Acciones básicas orientadas</th></tr></thead>
            <tbody>
              ${categorias.map((c) => `<tr><td><strong>${escapar(c.nombre)}</strong></td><td>${escapar(c.ejemplos)}</td><td>${escapar(c.acciones)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="ficha-seccion">
        <h3 class="titulo-gradient">${icono('info')} Supuestos honestos del análisis</h3>
        <ul class="lista-simple">
          <li>El análisis del equipo se ejecuta dentro del sandbox del navegador: es un análisis real del entorno en el que se abre el sistema, no una instalación con privilegios de administrador.</li>
          <li>Lo que el navegador no puede medir se declara honestamente como «No disponible» con su motivo técnico; jamás se inventan valores.</li>
          <li>El sistema es un recurso de consulta y orientación; <strong>no reemplaza</strong> la intervención del personal técnico especializado.</li>
          <li>El registro de fallas se guarda únicamente en este dispositivo (almacenamiento local): ningún dato sale del equipo ni se envía a servidores de terceros.</li>
        </ul>
        <div style="margin-top:16px">
          <button type="button" class="boton boton-secundario boton-pequeno" id="btn-borrar">${icono('trash-2')} Borrar todos los datos guardados en este equipo</button>
        </div>
      </div>

      <div class="ficha-seccion">
        <h3 class="titulo-gradient">${icono('book-open')} Referencias académicas</h3>
        <ul class="lista-simple">
          ${referenciasAcademicas.map((r) => `<li>${escapar(r)}</li>`).join('')}
        </ul>
      </div>
    </section>`;

  app.querySelector('#btn-borrar').addEventListener('click', async () => {
    try {
      await borrarTodosLosDatos();
      aviso('Todos los datos locales fueron borrados de este equipo.');
    } catch (error) {
      aviso('No se pudieron borrar los datos: ' + String(error.message));
    }
  });
}
