/**
 * qr.js — M10: Recursos de Apoyo y Códigos QR.
 * Galería de recursos con códigos QR generados en el cliente
 * (librería qrcode) apuntando a las URLs oficiales reales de la
 * bibliografía, con botón de descarga del PNG de cada QR.
 */

import { datos } from '../core/estado.js';
import { escapar, aviso } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { entradaEscalonada } from '../core/utils.js';
import { VIDEO_GUIDES } from '../core/video-guides.js';

function tarjetasVideos() {
  return [
    { id: 'V1', titulo: 'Fallas comunes y arranque', url: VIDEO_GUIDES.general, descripcion: 'Video principal para el flujo de atención: arranque y fallas comunes.' },
    { id: 'V2', titulo: 'Reparación de Windows (SFC/DISM)', url: VIDEO_GUIDES.sistemaOperativo, descripcion: 'Lentitud, reparación de Windows, SFC, DISM y archivos temporales.' },
    { id: 'V3', titulo: 'Comando rápido de reparación', url: VIDEO_GUIDES.comandoRapido, descripcion: 'Reparación rápida de archivos del sistema con un comando.' },
    { id: 'V4', titulo: 'Mantenimiento preventivo básico', url: VIDEO_GUIDES.mantenimiento, descripcion: 'Mantenimiento preventivo básico y gratuito para el equipo.' },
    { id: 'V5', titulo: 'Impresora, red, sonido o video', url: VIDEO_GUIDES.perifericosYRed, descripcion: 'Problemas de periféricos, red, sonido o video.' },
    { id: 'V6', titulo: 'Programas que no inician (DLL)', url: VIDEO_GUIDES.incompatibilidadDLL, descripcion: 'Error de programas que no inician por DLL faltante o incompatibilidad.' }
  ];
}

export async function render(app) {
  const recursos = await datos('recursos-qr.json');
  const videos = tarjetasVideos();

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('qr-code')} Recursos de apoyo</span>
        <h2 class="titulo-gradient">Códigos QR hacia recursos oficiales</h2>
        <p class="entradilla">
          Cada código QR se genera en tu navegador (no en un servidor) y apunta a la URL oficial real citada en la
          bibliografía del manual. Escanéalos con el teléfono para abrir la documentación oficial, o descarga el PNG
          para imprimirlo junto a las fichas.
        </p>
      </div>

      <div class="rejilla-qr" id="rejilla-qr">
        ${recursos.recursos.map((r) => `
          <div class="tarjeta tarjeta-qr" data-id="${r.id}">
            <span class="org">${escapar(r.organizacion)}</span>
            <h3>${escapar(r.titulo)}</h3>
            <div class="qr-imagen"><canvas data-url="${escapar(r.url)}" aria-label="Código QR hacia ${escapar(r.titulo)}"></canvas></div>
            <p class="url">${escapar(r.url)}</p>
            <p style="font-size:.84rem;color:var(--text-muted)">${escapar(r.descripcion)}</p>
            <p style="font-size:.78rem;color:var(--brand-primary)"><strong>Fichas vinculadas:</strong> ${r.fichas.join(', ')}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
              <button type="button" class="boton boton-secundario boton-pequeno" data-descargar="${r.id}">${icono('download')} Descargar QR</button>
              <a class="boton boton-fantasma boton-pequeno" href="${escapar(r.url)}" target="_blank" rel="noopener noreferrer">${icono('arrow-right')} Abrir</a>
            </div>
          </div>`).join('')}
      </div>

      <div class="ficha-seccion" style="margin-top:36px">
        <h3 class="titulo-gradient">${icono('play-circle')} Videos guía en YouTube (QR escaneables)</h3>
        <p style="color:var(--text-muted);margin:8px 0 16px;max-width:72ch">Escanea el código con tu celular o usa el botón directo para abrir el video de apoyo. Todos son recursos reales de YouTube.</p>
        <div class="rejilla-qr" id="rejilla-qr-videos">
          ${videos.map((v) => `
            <div class="tarjeta tarjeta-qr" data-id="${v.id}">
              <span class="org">YouTube · Video guía</span>
              <h3>${escapar(v.titulo)}</h3>
              <div class="qr-imagen"><canvas data-url="${escapar(v.url)}" aria-label="Código QR hacia ${escapar(v.titulo)}"></canvas></div>
              <p class="url">${escapar(v.url)}</p>
              <p style="font-size:.84rem;color:var(--text-muted)">${escapar(v.descripcion)}</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
                <button type="button" class="boton boton-secundario boton-pequeno" data-descargar="${v.id}">${icono('download')} Descargar QR</button>
                <a class="boton boton-fantasma boton-pequeno" href="${escapar(v.url)}" target="_blank" rel="noopener noreferrer">${icono('play-circle')} Ver video</a>
              </div>
            </div>`).join('')}
        </div>
      </div>

      <div class="transparencia" style="margin-top:32px">
        ${icono('info')} Antes de la entrega se verifica que cada enlace esté activo y que los QR escaneen correctamente
        hacia las URLs oficiales. Ninguna URL fue inventada: todas provienen de la bibliografía de la memoria técnica o de los videos de apoyo indicados.
      </div>
    </section>`;

  // Generación real de QR en cliente con la librería qrcode
  const QRCode = (await import('qrcode')).default;
  const lienzoPorId = new Map();

  for (const lienzo of app.querySelectorAll('canvas[data-url]')) {
    await QRCode.toCanvas(lienzo, lienzo.dataset.url, {
      width: 168,
      margin: 2,
      color: { dark: '#7C3A0B', light: '#FFFFFF' }
    });
    const tarjeta = lienzo.closest('[data-id]');
    if (tarjeta) lienzoPorId.set(tarjeta.dataset.id, lienzo);
  }

  entradaEscalonada(app.querySelector('#rejilla-qr'), 50);
  entradaEscalonada(app.querySelector('#rejilla-qr-videos'), 50);

  const todos = [...recursos.recursos, ...videos];
  app.querySelectorAll('[data-descargar]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const lienzo = lienzoPorId.get(boton.dataset.descargar);
      if (!lienzo) return;
      const item = todos.find((r) => r.id === boton.dataset.descargar);
      const nombre = item ? item.titulo : boton.dataset.descargar;
      const enlace = document.createElement('a');
      enlace.download = `qr-${boton.dataset.descargar}-${nombre.toLowerCase().replaceAll(' ', '-').slice(0, 40)}.png`;
      enlace.href = lienzo.toDataURL('image/png');
      enlace.click();
      aviso('Código QR descargado en PNG.');
    });
  });
}
