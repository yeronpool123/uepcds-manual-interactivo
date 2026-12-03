/**
 * visor.js — M5: Visor y descarga del manual.
 * Versión web navegable del manual completo (sección por sección con
 * tabla de contenidos lateral y buscador interno) y ruta PDF vía
 * @media print. Si la clienta aporta el PDF de Canva, se ofrece su
 * descarga directa desde el visor (ruta PDF A).
 */

import { datos, meta } from '../core/estado.js';
import { escapar } from '../core/utils.js';
import { icono } from '../core/icons.js';

/** Vista del visor del manual. */
export async function render(app) {
  const { fichas } = await datos('fichas.json');
  const { categorias } = await datos('meta.json');

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('book-open')} Manual técnico</span>
        <h2 class="titulo-gradient">Manual completo dentro del sistema</h2>
        <p class="entradilla">
          Lee el manual completo sección por sección o exporta la versión imprimible en PDF con la portada
          institucional y los créditos de la autora.
        </p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px" class="no-print">
          <button type="button" class="boton boton-primario" id="btn-pdf">${icono('printer')} Exportar manual a PDF</button>
          <span class="badge">${icono('info')} Ruta PDF: impresión del navegador (no requiere Internet)</span>
        </div>
      </div>

      <div class="manual-layout">
        <nav class="manual-toc no-print" aria-label="Tabla de contenidos del manual">
          <a href="#manual-intro">${icono('info')} 1. Introducción</a>
          <a href="#manual-problema">2. Planteamiento del problema</a>
          <a href="#manual-objetivos">3. Objetivos</a>
          <a href="#manual-flujo">4. Flujo de atención</a>
          <a href="#manual-categorias">5. Clasificación de fallas</a>
          ${categorias.map((c) => `<a class="nivel-2" href="#cat-${c.id}">5.${categorias.indexOf(c) + 1} ${escapar(c.nombre)}</a>`).join('')}
          <a href="#manual-terminos">6. Glosario de términos</a>
        </nav>

        <div class="manual-contenido" id="contenido-manual">
          <div class="manual-buscador no-print">
            <input type="search" id="buscar-manual" placeholder="Buscar en el manual: palabra clave (ej. reparación, antivirus)…" aria-label="Buscar en el manual" style="width:100%" />
          </div>

          <div id="manual-intro">
            <h2 class="titulo-gradient">1. Introducción</h2>
            <p>
              Este manual técnico interactivo para la detección y corrección de fallas en software fue desarrollado por
              <strong>${escapar(meta.autora)}</strong>, estudiante de ${escapar(meta.curso)} — Paralelo «${escapar(meta.paralelo)}»,
              como proyecto de grado previo a la obtención del título de Bachillerato Técnico en Informática (TICS) de la
              ${escapar(meta.institucion)}, conocida como «${escapar(meta.conocidaComo)}», en ${escapar(meta.ubicacion)},
              durante el periodo lectivo ${escapar(meta.periodo)}.
            </p>
            <p>
              La institución se rige bajo el lema: «${escapar(meta.lema.replace('«', '').replace('»', ''))}».
              El manual acompaña a los docentes de la institución en la identificación, clasificación y corrección básica
              de las fallas de software más frecuentes en los equipos informáticos del plantel.
            </p>
          </div>

          <h2 id="manual-problema" class="titulo-gradient">2. Planteamiento del problema</h2>
          <p>
            En la UEPCDS, docentes y estudiantes enfrentan con frecuencia problemas de software en los equipos de la
            institución: errores del sistema operativo, fallas en programas de Microsoft Office, incompatibilidad entre
            aplicaciones y configuraciones incorrectas. Cuando alguno de estos componentes falla, las actividades
            académicas y administrativas se interrumpen y, en la mayoría de los casos, los usuarios no saben reconocer
            el origen del inconveniente ni qué acciones básicas pueden aplicar antes de solicitar ayuda especializada.
          </p>
          <p>La consecuencia triple del problema es:</p>
          <ul>
            <li><strong>Pérdida de tiempo académico:</strong> clases y tareas administrativas se detienen por fallas que, en muchos casos, admiten solución sencilla guiada.</li>
            <li><strong>Dependencia excesiva del soporte técnico:</strong> problemas básicos escalan al personal especializado sin un criterio de diagnóstico previo.</li>
            <li><strong>Subaprovechamiento de los recursos tecnológicos:</strong> los equipos disponibles no rinden lo que deberían porque nadie documenta, clasifica ni atiende sus fallas de software de forma sistemática.</li>
          </ul>

          <h2 id="manual-objetivos" class="titulo-gradient">3. Objetivos</h2>
          <p><strong>Objetivo general:</strong> Desarrollar un manual técnico interactivo para la identificación y corrección básica de fallas en el software de los equipos informáticos de la Unidad Educativa Particular Cristiana Del Salvador (UEPCDS).</p>
          <p><strong>Objetivos específicos:</strong></p>
          <ol>
            <li>Organizar contenidos técnicos mediante recursos interactivos que permitan una consulta sencilla y favorezcan el aprendizaje sobre el funcionamiento adecuado del software.</li>
            <li>Generar una versión digital del manual en formato PDF que permita al personal de la UEPCDS consultar de manera práctica las soluciones propuestas y mejorar la atención de problemas básicos relacionados con el software.</li>
            <li>Proporcionar procedimientos e instrucciones claras para la identificación y la atención básica de las fallas de software más comunes que se presenten en la institución.</li>
          </ol>

          <h2 id="manual-flujo" class="titulo-gradient">4. Flujo de atención de una falla</h2>
          <p>Ante cualquier falla o mensaje de error, sigue el flujo oficial de atención del manual:</p>
          <ol>
            <li>Identifica el síntoma y anota el mensaje de error.</li>
            <li>Clasifica la falla: sistema operativo, programas de oficina, antivirus y seguridad, o incompatibilidad y configuración.</li>
            <li>Consulta la ficha técnica correspondiente y escanea el código QR del recurso de apoyo.</li>
            <li>Aplica el procedimiento de atención básica.</li>
            <li>Si se resolvió, registra el caso y aplica las medidas de prevención; si no se resolvió, escala al personal de soporte técnico especializado.</li>
          </ol>

          <h2 id="manual-categorias" class="titulo-gradient">5. Clasificación de fallas y fichas técnicas</h2>
          ${seccionCategoriasCorregido(fichas, categorias)}

          <h2 id="manual-terminos" class="titulo-gradient">6. Glosario de términos</h2>
          <p>Consulta el glosario completo interactivo del sistema en el módulo «Glosario». Los términos principales del manual son: antivirus, Canva, código QR, diagnóstico, falla de software, mantenimiento correctivo, PDF, sistema operativo y soporte técnico.</p>
        </div>
      </div>
    </section>`;

  app.querySelector('#btn-pdf').addEventListener('click', () => window.print());

  // Buscador interno: filtra los párrafos del manual
  const buscador = app.querySelector('#buscar-manual');
  buscador.addEventListener('input', () => {
    const texto = buscador.value.trim().toLowerCase();
    const bloques = app.querySelectorAll('.manual-contenido h2, .manual-contenido h3, .manual-contenido p, .manual-contenido li');
    bloques.forEach((b) => {
      if (!texto) { b.style.display = ''; return; }
      b.style.display = b.textContent.toLowerCase().includes(texto) ? '' : 'none';
    });
  });
}

/** Renderiza las fichas dentro del manual (versión resumida navegable). */
function seccionCategoriasCorregido(fichas, categorias) {
  return categorias.map((c, indice) => {
    const lista = fichas.filter((f) => f.categoria === c.id);
    return `
      <h3 id="cat-${c.id}">5.${indice + 1} ${escapar(c.nombre)}</h3>
      <p><strong>Ejemplos de fallas:</strong> ${escapar(c.ejemplos)}<br>
         <strong>Acciones básicas orientadas:</strong> ${escapar(c.acciones)}</p>
      ${lista.map((f) => `
        <div class="seccion-manual-imprimible">
          <p><strong>${f.codigo} — ${escapar(f.falla)}.</strong> ${escapar(f.descripcion)}</p>
          <p><strong>Posibles causas:</strong> ${f.causas.map((causa) => escapar(causa)).join(' · ')}</p>
          <p><strong>Procedimiento de atención básica:</strong></p>
          <ol>${f.procedimiento.map((paso) => `<li>${escapar(paso)}</li>`).join('')}</ol>
          <p><strong>Cuándo solicitar soporte técnico:</strong> ${escapar(f.soporte)}</p>
          <p><strong>Prevención:</strong> ${f.prevencion.map((p) => escapar(p)).join(' · ')}</p>
          <p class="fuente-ficha">Recurso de apoyo oficial: ${escapar(f.recurso.titulo)} — ${escapar(f.fuente)}</p>
        </div>`).join('')}`;
  }).join('');
}
