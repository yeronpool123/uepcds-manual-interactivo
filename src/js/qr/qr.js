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

export async function render(app) {
  const recursos = await datos('recursos-qr.json');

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

      <div class="transparencia" style="margin-top:32px">
        ${icono('info')} Antes de la entrega se verifica que cada enlace esté activo y que los QR escaneen correctamente
        hacia las URLs oficiales. Ninguna URL fue inventada: todas provienen de la bibliografía de la memoria técnica.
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
    lienzoPorId.set(lienzo.closest('[data-id]').dataset.id, lienzo);
  }

  entradaEscalonada(app.querySelector('#rejilla-qr'), 50);

  app.querySelectorAll('[data-descargar]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const lienzo = lienzoPorId.get(boton.dataset.descargar);
      if (!lienzo) return;
      const recurso = recursos.recursos.find((r) => r.id === boton.dataset.descargar);
      const enlace = document.createElement('a');
      enlace.download = `qr-${recurso.id}-${recurso.titulo.toLowerCase().replaceAll(' ', '-').slice(0, 40)}.png`;
      enlace.href = lienzo.toDataURL('image/png');
      enlace.click();
      aviso('Código QR descargado en PNG.');
    });
  });
}
