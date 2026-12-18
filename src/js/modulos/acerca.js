/**
 * acerca.js — Vista "Manual" del proyecto (antes "Acerca").
 * Muestra la ficha institucional, el objetivo general y el flujo de
 * atención interactivo (Figura 2) con enlaces, guías visuales, QR
 * a videos de YouTube y un bloque final de retroalimentación.
 */

import { meta, datos } from '../core/estado.js';
import { escapar, aviso } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { borrarTodosLosDatos, leerColeccion, guardarColeccion } from '../core/store.js';

import { VIDEO_GUIDES } from '../core/video-guides.js';

const COLECCION_FEEDBACK = 'feedback-flujo';

function enlaceSeguro(url, texto) {
  return `<a class="boton boton-secundario boton-pequeno" href="${escapar(url)}" target="_blank" rel="noopener noreferrer">${icono('play-circle')} ${escapar(texto)}</a>`;
}

export async function render(app) {
  const { categorias, objetivoGeneral, flujoAtencion, referenciasAcademicas, tipoTrabajo, lineaInvestigacion, campoAccion } = await datos('meta.json');

  // Mapeo de destino por paso del flujo (interactivo) — cada paso tiene destino único
  const destinos = {
    0: { href: '#/', etiqueta: 'Ir al inicio', icono: 'home', irInicio: true },
    1: { href: '#/sintomas', etiqueta: 'Identificar síntoma', icono: 'life-buoy' },
    2: { href: '#/fichas?vista=categorias', etiqueta: 'Clasificar la falla', icono: 'layout-grid' },
    3: { href: '#/fichas?vista=seleccionar', etiqueta: 'Consultar ficha y QR', icono: 'qr-code' },
    4: { href: '#/fichas?vista=procedimientos', etiqueta: 'Ver procedimientos', icono: 'list-checks' },
    5: { href: '#flujo-verificacion', etiqueta: 'Ir a la verificación', icono: 'message-circle', ancla: true }
  };

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('book-open')} Manual del proyecto</span>
        <h2 class="titulo-gradient">${escapar(meta.titulo)}</h2>
        <p class="entradilla">${escapar(tipoTrabajo)}</p>
      </div>

      <div class="tarjeta" style="display:flex;gap:24px;flex-wrap:wrap;align-items:center">
        <img src="${meta.baseUrl}assets/img/logo.png" alt="Emblema de la ${escapar(meta.institucion)}" style="width:96px;height:96px;border-radius:50%" loading="lazy" />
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
        <p style="margin-top:14px"><strong>Línea de investigación:</strong> ${escapar(lineaInvestigacion)}<br>
           <strong>Área / campo de acción:</strong> ${escapar(campoAccion)}</p>
      </div>

      <div class="ficha-seccion">
        <h3 class="titulo-gradient">${icono('arrow-right')} Flujo de atención (Figura 2)</h3>
        <p style="color:var(--text-muted);margin-top:6px;max-width:70ch">Haz clic en cada paso para ir directamente a la sección que necesitas. Así sabes en todo momento a dónde dirigirte.</p>

        <div class="guia-visual-flujo" aria-label="Guía visual de navegación">
          <a class="guia-paso" href="#/sintomas">
            <span class="guia-icono">${icono('life-buoy')}</span>
            <span class="guia-texto"><strong>1. Identifica</strong><small>Ve a Síntomas</small></span>
          </a>
          <span class="guia-flecha" aria-hidden="true">${icono('arrow-right')}</span>
          <a class="guia-paso" href="#/fichas?vista=seleccionar">
            <span class="guia-icono">${icono('file-text')}</span>
            <span class="guia-texto"><strong>2. Consulta</strong><small>Abre una ficha</small></span>
          </a>
          <span class="guia-flecha" aria-hidden="true">${icono('arrow-right')}</span>
          <a class="guia-paso" href="#/fichas?vista=procedimientos">
            <span class="guia-icono">${icono('check-circle')}</span>
            <span class="guia-texto"><strong>3. Aplica</strong><small>Sigue el procedimiento</small></span>
          </a>
          <span class="guia-flecha" aria-hidden="true">${icono('arrow-right')}</span>
          <a class="guia-paso" href="#/registro">
            <span class="guia-icono">${icono('clipboard-list')}</span>
            <span class="guia-texto"><strong>4. Registra</strong><small>Guarda el caso</small></span>
          </a>
        </div>

        <div class="diagrama-flujo diagrama-flujo-interactivo" style="margin-top:18px;max-width:760px">
          ${flujoAtencion.map((nodo, i) => {
            const d = destinos[nodo.paso] || { href: '#/', etiqueta: 'Ir', icono: 'arrow-right' };
            const detalles = {
              0: 'Ir al inicio de la página principal para comenzar.',
              1: 'Anotar el mensaje de error y describir el síntoma.',
              2: 'Clasificar la falla: sistema operativo, programas de oficina, antivirus y seguridad o incompatibilidad.',
              3: 'Seleccionar la falla observada y consultar su ficha técnica / código QR de apoyo.',
              4: 'Seguir los procedimientos paso a paso para corregir las fallas observadas.',
              5: 'SÍ: registrar el caso y aplicar prevención · NO: escalar al soporte técnico especializado.'
            };
            const detalle = detalles[nodo.paso] ?? nodo.detalle;
            const etiquetaIr = d.etiqueta || 'Abrir';
            return `
            ${i > 0 ? '<div class="conector-flujo" aria-hidden="true"></div>' : ''}
            <a class="nodo-flujo nodo-flujo-enlace ${nodo.paso === 5 ? 'decision-flujo' : ''}" href="${d.href}" ${d.ancla ? 'data-ancla="flujo-verificacion"' : ''} ${d.irInicio ? 'data-ir-inicio="1"' : ''} aria-label="${escapar(nodo.titulo)}. ${escapar(etiquetaIr)}">
              <span class="numero">${nodo.paso === 0 ? icono('home') : nodo.paso}</span>
              <div class="nodo-contenido">
                <strong>${escapar(nodo.titulo)}</strong>
                <span>${escapar(detalle)}</span>
                <small class="nodo-cta">${icono(d.icono || 'arrow-right')} ${escapar(etiquetaIr)}</small>
              </div>
              <span class="nodo-ir" aria-hidden="true">${icono('arrow-right')}</span>
            </a>`;
          }).join('')}

          <div class="ramas-flujo">
            <a class="rama-flujo rama-si rama-flujo-enlace" href="#/registro?estado=resuelto">
              <strong>SÍ — SE RESOLVIÓ ${icono('arrow-right')}</strong>
              <span>Registrar el caso en el Registro de Fallas y aplicar las medidas de prevención de la ficha.</span>
            </a>
            <a class="rama-flujo rama-no rama-flujo-enlace" href="#/registro?estado=pendiente">
              <strong>NO — PERSISTE ${icono('arrow-right')}</strong>
              <span>Escalar al personal de soporte técnico especializado con toda la información recopilada.</span>
            </a>
          </div>
        </div>

        <div class="tarjeta tarjeta-video-flujo" style="margin-top:22px">
          <div class="video-flujo-info">
            <span class="badge">${icono('play-circle')} Video guía — Paso 3</span>
            <h4 style="margin-top:10px;font-size:1rem">Consulta el recurso de apoyo en video</h4>
            <p style="color:var(--text-muted);font-size:.9rem;margin-top:6px;max-width:60ch">Escanea el código QR con tu celular para ver el video de apoyo sobre fallas comunes y arranque, o ábrelo directamente con el botón.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
              ${enlaceSeguro(VIDEO_GUIDES.general, 'Ver video guía')}
              ${enlaceSeguro(VIDEO_GUIDES.sistemaOperativo, 'Reparación de Windows')}
            </div>
          </div>
          <div class="video-flujo-qr">
            <div class="qr-marco" id="qr-flujo-general" aria-label="Código QR al video guía general"></div>
            <p class="qr-pie">Escanea para abrir el video</p>
          </div>
        </div>

        <div class="rejilla-videos-guia" style="margin-top:18px">
          ${tarjetaVideo('Sistema operativo', 'Lentitud, SFC, DISM y archivos temporales.', VIDEO_GUIDES.sistemaOperativo, 'qr-v-so')}
          ${tarjetaVideo('Comando rápido', 'Reparación rápida de archivos del sistema.', VIDEO_GUIDES.comandoRapido, 'qr-v-cmd')}
          ${tarjetaVideo('Mantenimiento', 'Mantenimiento preventivo básico y gratuito.', VIDEO_GUIDES.mantenimiento, 'qr-v-mant')}
          ${tarjetaVideo('Periféricos y red', 'Problemas de impresora, red, sonido o video.', VIDEO_GUIDES.perifericosYRed, 'qr-v-per')}
          ${tarjetaVideo('Programas / DLL', 'Error de programas que no inician o DLL faltante.', VIDEO_GUIDES.incompatibilidadDLL, 'qr-v-dll')}
        </div>
      </div>

      <div class="ficha-seccion" id="flujo-verificacion">
        <h3 class="titulo-gradient">${icono('message-circle')} ¿Te funcionó la solución?</h3>
        <p style="color:var(--text-muted);max-width:68ch">Tu respuesta ayuda a mejorar el manual y a dejar constancia de la atención realizada.</p>

        <div class="tarjeta feedback-flujo" style="margin-top:14px;max-width:760px">
          <p style="font-weight:700;margin-bottom:10px">Selecciona un resultado:</p>
          <div class="feedback-opciones" role="radiogroup" aria-label="¿Te funcionó la solución?">
            <button type="button" class="boton boton-secundario feedback-opcion" data-resultado="si" aria-pressed="false">${icono('check-circle')} Sí me funcionó</button>
            <button type="button" class="boton boton-secundario feedback-opcion" data-resultado="no" aria-pressed="false">${icono('alert-triangle')} No me funcionó</button>
          </div>
          <div class="campo" style="margin-top:14px">
            <label for="feedback-comentario">Comentario (opcional)</label>
            <textarea id="feedback-comentario" maxlength="500" placeholder="Cuéntanos brevemente qué falla tenías y qué pasó (opcional)"></textarea>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
            <button type="button" class="boton boton-primario" id="btn-enviar-feedback">${icono('send')} Enviar comentario</button>
            <span id="feedback-estado" class="feedback-estado" aria-live="polite"></span>
          </div>
          <div id="feedback-reciente" style="margin-top:16px"></div>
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

  // Ancla suave para el paso 5
  app.querySelectorAll('[data-ancla]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const destino = app.querySelector('#' + a.dataset.ancla);
      if (destino) destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // INICIO: llevar a la portada principal (arriba)
  app.querySelectorAll('[data-ir-inicio]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.hash = '#/';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // QR del video general
  renderQR(app.querySelector('#qr-flujo-general'), VIDEO_GUIDES.general, 140);
  // QRs de tarjetas de video
  const mapaQR = [
    ['qr-v-so', VIDEO_GUIDES.sistemaOperativo],
    ['qr-v-cmd', VIDEO_GUIDES.comandoRapido],
    ['qr-v-mant', VIDEO_GUIDES.mantenimiento],
    ['qr-v-per', VIDEO_GUIDES.perifericosYRed],
    ['qr-v-dll', VIDEO_GUIDES.incompatibilidadDLL]
  ];
  for (const [id, url] of mapaQR) renderQR(app.querySelector('#' + id), url, 110);

  configurarFeedback(app);

  app.querySelector('#btn-borrar').addEventListener('click', async () => {
    try {
      await borrarTodosLosDatos();
      aviso('Todos los datos locales fueron borrados de este equipo.');
      pintarFeedbackReciente(app);
    } catch (error) {
      aviso('No se pudieron borrar los datos: ' + String(error.message));
    }
  });
}

function tarjetaVideo(titulo, descripcion, url, qrId) {
  return `
    <article class="tarjeta tarjeta-video-guia">
      <div class="qr-marco qr-marco-pequeno" id="${qrId}" aria-label="Código QR: ${escapar(titulo)}"></div>
      <div>
        <h4 style="font-size:.96rem;margin-bottom:4px">${escapar(titulo)}</h4>
        <p style="font-size:.84rem;color:var(--text-muted);margin-bottom:10px">${escapar(descripcion)}</p>
        <a class="enlace-video" href="${escapar(url)}" target="_blank" rel="noopener noreferrer">${icono('play-circle')} Ver video guía</a>
      </div>
    </article>`;
}

async function renderQR(contenedor, url, width) {
  if (!contenedor) return;
  try {
    const QRCode = (await import('qrcode')).default;
    const lienzo = document.createElement('canvas');
    await QRCode.toCanvas(lienzo, url, {
      width,
      margin: 1,
      color: { dark: '#7C3A0B', light: '#FFFFFF' }
    });
    contenedor.innerHTML = '';
    contenedor.appendChild(lienzo);
  } catch (error) {
    contenedor.innerHTML = `<a class="enlace-video" href="${escapar(url)}" target="_blank" rel="noopener noreferrer">Abrir video</a>`;
  }
}

function configurarFeedback(app) {
  let resultado = '';
  const botones = app.querySelectorAll('.feedback-opcion');
  const estado = app.querySelector('#feedback-estado');
  const comentario = app.querySelector('#feedback-comentario');

  botones.forEach((btn) => {
    btn.addEventListener('click', () => {
      resultado = btn.dataset.resultado;
      botones.forEach((b) => {
        const activo = b.dataset.resultado === resultado;
        b.classList.toggle('seleccionado', activo);
        b.setAttribute('aria-pressed', String(activo));
      });
      estado.textContent = resultado === 'si'
        ? 'Marcaste: Sí me funcionó.'
        : 'Marcaste: No me funcionó. Puedes dejar un comentario para registrar qué pasó.';
      estado.className = 'feedback-estado ' + (resultado === 'si' ? 'ok' : 'warn');
    });
  });

  app.querySelector('#btn-enviar-feedback').addEventListener('click', async () => {
    if (!resultado) {
      aviso('Selecciona primero si la solución te funcionó o no.');
      estado.textContent = 'Selecciona una opción antes de enviar.';
      estado.className = 'feedback-estado warn';
      return;
    }
    const texto = comentario.value.trim();
    const entrada = {
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      fecha: new Date().toISOString(),
      resultado,
      comentario: texto
    };
    try {
      const lista = await leerColeccion(COLECCION_FEEDBACK);
      lista.unshift(entrada);
      await guardarColeccion(COLECCION_FEEDBACK, lista.slice(0, 20));
      comentario.value = '';
      estado.textContent = 'Gracias. Tu comentario se guardó en este dispositivo.';
      estado.className = 'feedback-estado ok';
      aviso('Comentario guardado. ¡Gracias por tu respuesta!');
      pintarFeedbackReciente(app);
    } catch (error) {
      estado.textContent = 'No se pudo guardar el comentario en este dispositivo.';
      estado.className = 'feedback-estado warn';
      aviso('No se pudo guardar: ' + String(error.message));
    }
  });

  pintarFeedbackReciente(app);
}

async function pintarFeedbackReciente(app) {
  const contenedor = app.querySelector('#feedback-reciente');
  if (!contenedor) return;
  let lista = [];
  try { lista = await leerColeccion(COLECCION_FEEDBACK); } catch { lista = []; }
  if (!lista.length) {
    contenedor.innerHTML = '<p style="font-size:.84rem;color:var(--text-muted)">Aún no hay comentarios guardados en este dispositivo.</p>';
    return;
  }
  const ultimos = lista.slice(0, 3);
  contenedor.innerHTML = `
    <p style="font-size:.8rem;font-weight:700;color:var(--text-muted);margin-bottom:8px">Últimas respuestas guardadas en este equipo:</p>
    <ul class="lista-simple" style="margin:0">
      ${ultimos.map((r) => {
        const fecha = new Date(r.fecha).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' });
        const etiqueta = r.resultado === 'si' ? 'Sí funcionó' : 'No funcionó';
        const detalle = r.comentario ? ` — ${escapar(r.comentario)}` : '';
        return `<li><strong>${etiqueta}</strong> <span style="color:var(--text-muted)">(${escapar(fecha)})</span>${detalle}</li>`;
      }).join('')}
    </ul>`;
}
