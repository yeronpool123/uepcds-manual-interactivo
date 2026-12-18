/**
 * biblioteca.js — M4: Biblioteca de Fichas Técnicas.
 * Navegación por las 4 categorías de la Tabla 1 de la memoria técnica
 * y vista de detalle de cada ficha según la estructura del Anexo A.
 */

import { datos } from '../core/estado.js';
import { escapar } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { entradaEscalonada } from '../core/utils.js';
import { VIDEO_GUIDES, videoPorCategoria } from '../core/video-guides.js';

const ICONOS_CATEGORIA = { so: 'cpu', of: 'table', av: 'shield-check', ic: 'info' };

const CAPTURAS_DISPONIBLES = new Set([
  'captura-of02-recuperacion-documentos.png'
]);

function seccionProcedimientosId(ficha) {
  return `procedimientos-${ficha.codigo.toLowerCase()}`;
}

function bloqueCaptura(ficha) {
  const ruta = `${import.meta.env.BASE_URL}assets/capturas/${ficha.captura}`;
  const altPorCodigo = {
    'FT-OF-02': 'Opciones de Word/Office: Administrar documento y Recuperar documentos sin guardar'
  };
  const alt = altPorCodigo[ficha.codigo] || `Captura del procedimiento: ${ficha.falla}`;
  const disponible = CAPTURAS_DISPONIBLES.has(ficha.captura);

  if (!disponible) {
    return `
      <div class="contenedor-captura">
        <div>
          ${icono('camera')}
          <p><strong>Espacio reservado para la captura real.</strong><br>Archivo esperado: <span class="metrica-mono">${escapar(ficha.captura)}</span><br>Este contenedor se completará con la captura auténtica del procedimiento.</p>
        </div>
      </div>`;
  }

  return `
    <figure class="captura-procedimiento">
      <img class="captura-procedimiento-img" src="${ruta}" alt="${escapar(alt)}" loading="lazy" />
      <figcaption class="captura-pie">Referencia visual del procedimiento. ${escapar(alt)}.</figcaption>
    </figure>`;
}


/** Vista principal: biblioteca con navegación por categorías. */
export async function render(app) {
  const { fichas } = await datos('fichas.json');
  const { categorias } = await datos('meta.json');
  const vista = (window.__consultaRuta && window.__consultaRuta.get('vista')) || '';

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('file-text')} Biblioteca técnica</span>
        <h2 class="titulo-gradient">Fichas técnicas del manual</h2>
        <p class="entradilla">
          Las fallas de software más frecuentes en los equipos de la institución, organizadas por las 4 categorías
          de la memoria técnica. Cada ficha sigue la estructura del Anexo A: falla, causas, Procedimiento de atención
          básica, recurso de apoyo con QR, momento de escalar y prevención.
        </p>
      </div>

      ${vista === 'categorias' ? `
        <div class="aviso-respaldo resaltado-flujo" id="zona-categorias" style="background:var(--brand-tint);border-color:rgba(180,90,26,.35);max-width:760px">
          ${icono('layout-grid')}
          <div><strong>Clasificación de la falla (Paso 2).</strong> Elige una categoría para filtrar las fichas: sistema operativo, programas de oficina, antivirus y seguridad o incompatibilidad.</div>
        </div>` : ''}
      ${vista === 'seleccionar' ? `
        <div class="aviso-respaldo resaltado-flujo" id="zona-seleccionar" style="background:var(--brand-tint);border-color:rgba(180,90,26,.35);max-width:760px">
          ${icono('qr-code')}
          <div><strong>Consultar la ficha técnica (Paso 3).</strong> Selecciona la falla observada para abrir su ficha y escanear el código QR del recurso de apoyo.</div>
        </div>` : ''}
      ${vista === 'procedimientos' ? `
        <div class="aviso-respaldo resaltado-flujo" id="zona-procedimientos" style="background:var(--brand-tint);border-color:rgba(180,90,26,.35);max-width:760px">
          ${icono('list-checks')}
          <div><strong>Aplicar el procedimiento (Paso 4).</strong> Abre la ficha de la falla y sigue la sección «Procedimiento de atención básica» paso a paso.</div>
        </div>` : ''}

      <div class="filtros-registro" id="panel-categorias" role="tablist" aria-label="Filtrar por categoría">
        <button type="button" class="boton boton-pequeno boton-primario" data-categoria="todas">Todas (${fichas.length})</button>
        ${categorias.map((c) => {
          const n = fichas.filter((f) => f.categoria === c.id).length;
          return `<button type="button" class="boton boton-pequeno boton-secundario" data-categoria="${c.id}">${escapar(c.nombre)} (${n})</button>`;
        }).join('')}
      </div>

      <div class="rejilla-fichas" id="rejilla-fichas"></div>
    </section>`;

  const rejilla = app.querySelector('#rejilla-fichas');

  function pintar(categoria) {
    const lista = categoria === 'todas' ? fichas : fichas.filter((f) => f.categoria === categoria);
    const sufijo = vista === 'procedimientos' ? '?vista=procedimientos' : '';
    rejilla.innerHTML = lista.map((f) => {
      const cat = categorias.find((c) => c.id === f.categoria);
      return `
        <a class="tarjeta tarjeta-ficha enlace-tarjeta" href="#/ficha/${f.codigo}${sufijo}">
          <span class="codigo">${f.codigo}</span>
          <span class="badge">${icono(ICONOS_CATEGORIA[f.categoria], 'icono-badge')} ${escapar(cat.nombre)}</span>
          <h3>${escapar(f.falla)}</h3>
          <p>${escapar(f.descripcion)}</p>
          <span class="ir" style="font-weight:700;font-size:.82rem;color:var(--brand-dark);display:inline-flex;align-items:center;gap:6px">Ver procedimiento ${icono('arrow-right')}</span>
        </a>`;
    }).join('');
    entradaEscalonada(rejilla, 40);
  }

  pintar('todas');

  const zonaResaltada = app.querySelector('.resaltado-flujo');
  if (zonaResaltada) setTimeout(() => zonaResaltada.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);

  app.querySelectorAll('[data-categoria]').forEach((boton) => {
    boton.addEventListener('click', () => {
      app.querySelectorAll('[data-categoria]').forEach((b) => {
        b.classList.remove('boton-primario');
        b.classList.add('boton-secundario');
      });
      boton.classList.remove('boton-secundario');
      boton.classList.add('boton-primario');
      pintar(boton.dataset.categoria);
    });
  });
}

/** Vista de detalle de una ficha. */
export async function renderFicha(app, codigo) {
  const { fichas } = await datos('fichas.json');
  const { categorias } = await datos('meta.json');
  const ficha = fichas.find((f) => f.codigo === codigo);

  if (!ficha) {
    app.innerHTML = `
      <section class="contenedor seccion">
        <div class="vacio-amable">
          ${icono('file-text')}
          <h3>No encontramos esa ficha</h3>
          <p>Verifica el código o vuelve a la biblioteca de fichas técnicas.</p>
          <a href="#/fichas" class="boton boton-primario" style="margin-top:14px">Ir a la biblioteca</a>
        </div>
      </section>`;
    return;
  }

  const cat = categorias.find((c) => c.id === ficha.categoria);

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="ficha-detalle">
        <a href="#/fichas" class="boton boton-fantasma boton-pequeno no-print" style="margin-bottom:18px">${icono('chevron-left')} Volver a la biblioteca</a>

        <div class="ficha-encabezado">
          <span class="badge badge-codigo">${ficha.codigo}</span>
          <span class="badge">${icono(ICONOS_CATEGORIA[ficha.categoria], 'icono-badge')} ${escapar(cat.nombre)}</span>
          <button type="button" class="boton boton-secundario boton-pequeno no-print" id="btn-pdf">${icono('printer')} Exportar ficha a PDF</button>
        </div>
        <h1 class="titulo-gradient" style="font-size:clamp(1.6rem,3.4vw,2.3rem)">${escapar(ficha.falla)}</h1>

        <div class="ficha-seccion">
          <p style="font-size:1.02rem">${escapar(ficha.descripcion)}</p>
        </div>

        <div class="ficha-seccion">
          <h3>${icono('alert-triangle')} Posibles causas</h3>
          <ul class="lista-simple">
            ${ficha.causas.map((c) => `<li>${escapar(c)}</li>`).join('')}
          </ul>
        </div>

        <div class="ficha-seccion" id="${seccionProcedimientosId(ficha)}">
          <h3>${icono('activity')} Procedimiento de atención básica</h3>
          <div class="aviso-respaldo">
            ${icono('alert-triangle')}
            <div><strong>Antes de empezar:</strong> guarda tu trabajo y, si el procedimiento modifica configuración, respalda la información importante del equipo. Nunca apliques cambios sin respaldo previo.</div>
          </div>
          <ol class="lista-pasos">
            ${ficha.procedimiento.map((p) => `<li>${escapar(p)}</li>`).join('')}
          </ol>
        </div>

        <div class="ficha-seccion">
          <h3>${icono('camera')} Captura del procedimiento</h3>
          ${bloqueCaptura(ficha)}
        </div>

        <div class="ficha-seccion">
          <h3>${icono('qr-code')} Recurso de apoyo oficial</h3>
          <p style="margin-bottom:12px">${escapar(ficha.recurso.titulo)}. Escanea el código con el teléfono para abrir el documento oficial, o usa el botón directo.</p>
          <div class="qr-ficha" id="qr-ficha"></div>
          <div style="margin-top:10px">
            <a class="boton boton-secundario boton-pequeno" href="${escapar(ficha.recurso.url)}" target="_blank" rel="noopener noreferrer">${icono('arrow-right')} Abrir recurso oficial</a>
          </div>
          <p class="fuente-ficha" style="margin-top:10px">Fuente oficial citada: <a href="${escapar(ficha.fuente)}" target="_blank" rel="noopener noreferrer">${escapar(ficha.fuente)}</a></p>
        </div>

        <div class="ficha-seccion">
          <h3>${icono('play-circle')} Video guía de apoyo</h3>
          <p style="margin-bottom:12px">Escanea el código QR para ver un video de apoyo relacionado con esta categoría, o ábrelo directamente en YouTube.</p>
          <div class="qr-ficha" id="qr-video-ficha"></div>
          <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap">
            <a class="boton boton-primario boton-pequeno" id="btn-video-ficha" href="#" target="_blank" rel="noopener noreferrer">${icono('play-circle')} Ver video guía</a>
            <a class="boton boton-secundario boton-pequeno" href="${escapar(VIDEO_GUIDES.general)}" target="_blank" rel="noopener noreferrer">${icono('play-circle')} Video general de fallas</a>
          </div>
        </div>

        <div class="ficha-seccion">
          <h3>${icono('life-buoy')} Cuándo solicitar soporte técnico</h3>
          <p>${escapar(ficha.soporte)}</p>
        </div>

        <div class="ficha-seccion">
          <h3>${icono('shield-check')} Prevención</h3>
          <ul class="lista-simple">
            ${ficha.prevencion.map((p) => `<li>${escapar(p)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>`;

  // Exportación de la ficha a PDF vía impresión
  app.querySelector('#btn-pdf').addEventListener('click', () => window.print());

  // QR en cliente para el recurso de apoyo y el video guía
  const vistaParam = (window.__consultaRuta && window.__consultaRuta.get('vista')) || '';
  if (vistaParam === 'procedimientos') {
    const proc = app.querySelector('#' + seccionProcedimientosId(ficha));
    if (proc) setTimeout(() => proc.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }

  const contenedorQR = app.querySelector('#qr-ficha');
  const contenedorQRVideo = app.querySelector('#qr-video-ficha');
  const urlVideo = videoPorCategoria(ficha.categoria);
  const btnVideo = app.querySelector('#btn-video-ficha');
  if (btnVideo) btnVideo.href = urlVideo;

  try {
    const QRCode = (await import('qrcode')).default;

    const lienzo = document.createElement('canvas');
    await QRCode.toCanvas(lienzo, ficha.recurso.url, { width: 128, margin: 1, color: { dark: '#7C3A0B', light: '#FFFFFF' } });
    contenedorQR.appendChild(lienzo);
    const enlace = document.createElement('a');
    enlace.href = ficha.recurso.url;
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';
    enlace.textContent = ficha.recurso.url;
    enlace.style.fontSize = '0.8rem';
    enlace.style.wordBreak = 'break-all';
    enlace.style.color = 'var(--text-muted)';
    contenedorQR.appendChild(enlace);

    if (contenedorQRVideo) {
      const lienzoVideo = document.createElement('canvas');
      await QRCode.toCanvas(lienzoVideo, urlVideo, { width: 128, margin: 1, color: { dark: '#7C3A0B', light: '#FFFFFF' } });
      contenedorQRVideo.appendChild(lienzoVideo);
      const enlaceVideo = document.createElement('a');
      enlaceVideo.href = urlVideo;
      enlaceVideo.target = '_blank';
      enlaceVideo.rel = 'noopener noreferrer';
      enlaceVideo.textContent = urlVideo;
      enlaceVideo.style.fontSize = '0.8rem';
      enlaceVideo.style.wordBreak = 'break-all';
      enlaceVideo.style.color = 'var(--text-muted)';
      contenedorQRVideo.appendChild(enlaceVideo);
    }
  } catch (error) {
    contenedorQR.innerHTML = `<a class="boton boton-secundario boton-pequeno" href="${escapar(ficha.recurso.url)}" target="_blank" rel="noopener noreferrer">Abrir el recurso oficial</a>`;
    if (contenedorQRVideo) {
      contenedorQRVideo.innerHTML = `<a class="boton boton-secundario boton-pequeno" href="${escapar(urlVideo)}" target="_blank" rel="noopener noreferrer">Abrir video guía</a>`;
    }
  }
}
