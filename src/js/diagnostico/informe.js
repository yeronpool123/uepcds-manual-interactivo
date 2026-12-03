/**
 * informe.js — Render del informe de diagnóstico y rutas de salida:
 * exportación a PDF vía @media print y envío al Registro de Fallas (M6).
 */

import { escapar, fechaHoraLocal } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { guardarColeccion, leerColeccion } from '../core/store.js';
import { aviso } from '../core/utils.js';

const ETIQUETAS = {
  optimo: { texto: 'Óptimo', clase: 'estado-optimo' },
  atencion: { texto: 'Atención', clase: 'estado-atencion' },
  critico: { texto: 'Crítico', clase: 'estado-critico' },
  nodisponible: { texto: 'No disponible', clase: 'estado-na' }
};

/** Construye el HTML completo del informe. */
export function renderInforme(informe) {
  const grado = Math.min(100, Math.max(0, informe.puntuacion));
  const problemas = informe.comprobaciones.filter((c) => c.estado === 'critico' || c.estado === 'atencion');

  const filas = informe.comprobaciones.map((c) => {
    const e = ETIQUETAS[c.estado] || ETIQUETAS.nodisponible;
    const ficha = c.fichaVinculada
      ? `<a href="#/ficha/${c.fichaVinculada}" style="color:var(--brand-dark);font-weight:700">${c.fichaVinculada}</a>`
      : '—';
    return `
      <tr>
        <td class="id-col">${c.id}</td>
        <td>${escapar(c.nombre)}<br><span style="font-size:.74rem;color:var(--text-muted);font-family:var(--fuente-metricas)">${escapar(c.api)}</span></td>
        <td class="valor-col">${escapar(c.valor)}</td>
        <td><span class="estado ${e.clase}">${e.texto}</span></td>
        <td>${ficha}</td>
      </tr>`;
  }).join('');

  const resumenProblemas = problemas.length
    ? `<div class="tarjeta ficha-seccion" style="border-left:4px solid var(--brand-light)">
         <h3>${icono('alert-triangle')} Top de problemas detectados</h3>
         <ul class="lista-simple" style="margin-top:10px">
           ${problemas.map((p) => `<li><strong>${escapar(p.nombre)}</strong> — ${escapar(p.detalle)}${p.fichaVinculada ? ` Ver <a href="#/ficha/${p.fichaVinculada}" style="color:var(--brand-dark);font-weight:700">ficha ${p.fichaVinculada}</a>.` : ''}</li>`).join('')}
         </ul>
       </div>`
    : '';

  return `
    <div class="informe-cabecera">
      <div class="puntuacion-circulo" style="--grado:${grado}%">
        <div class="interior">
          <div>
            <div class="numero">${informe.puntuacion}</div>
            <div class="denominador">de 100<br><span style="font-size:.62rem">salud</span></div>
          </div>
        </div>
      </div>
      <div>
        <h2 class="titulo-gradient">Informe de diagnóstico</h2>
        <p style="color:var(--text-muted);margin-top:6px">
          Modo <strong>${nombreProfundidad(informe.profundidad)}</strong> · ${escapar(fechaHoraLocal(informe.fecha))}
        </p>
      </div>
    </div>

    ${resumenProblemas}

    <div class="tarjeta ficha-seccion">
      <h3>Comprobaciones ejecutadas (${informe.comprobaciones.length})</h3>
      <div style="overflow-x:auto;margin-top:10px">
        <table class="tabla-comprobaciones">
          <thead>
            <tr><th>ID</th><th>Comprobación · API real</th><th>Valor medido</th><th>Estado</th><th>Ficha</th></tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>

    <div class="transparencia">
      ${icono('info')} Análisis ejecutado dentro del entorno seguro del navegador sobre este equipo, el ${escapar(fechaHoraLocal(informe.fecha))}.
      Fórmula pública: Óptimo = 100, Atención = 50, Crítico = 0; «No disponible» queda excluida del promedio.
      Ponderación: hardware 30 % · software/almacenamiento 35 % · seguridad y red 20 % · compatibilidad 15 %.
      ${informe.excluidas > 0 ? `Se excluyeron ${informe.excluidas} comprobación(es) no expuestas por este navegador.` : ''}
    </div>

    <div class="acciones-informe no-print" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px">
      <button type="button" class="boton boton-primario" data-accion="exportar">${icono('printer')} Exportar informe a PDF</button>
      <button type="button" class="boton boton-secundario" data-accion="registrar">${icono('clipboard-list')} Guardar en el Registro de Fallas</button>
    </div>`;
}

/** Nombre legible de la profundidad. */
export function nombreProfundidad(p) {
  return { rapido: 'Rápido', medio: 'Medio', profundo: 'Profundo' }[p] || p;
}

/** Conecta el informe con sus acciones (exportar y registrar). */
export function conectarAccionesInforme(contenedor, informe) {
  const botonExportar = contenedor.querySelector('[data-accion="exportar"]');
  const botonRegistrar = contenedor.querySelector('[data-accion="registrar"]');
  if (botonExportar) botonExportar.addEventListener('click', () => window.print());
  if (botonRegistrar) {
    botonRegistrar.addEventListener('click', async () => {
      const problemas = informe.comprobaciones.filter((c) => c.estado === 'critico' || c.estado === 'atencion');
      const registro = {
        id: undefined,
        fecha: new Date().toISOString(),
        aula: 'Equipo diagnosticado desde el sistema',
        falla: `Diagnóstico ${nombreProfundidad(informe.profundidad)}: puntuación de salud ${informe.puntuacion}/100`,
        categoria: 'so',
        accion: problemas.length
          ? `Comprobaciones con alerta: ${problemas.map((p) => p.id).join(', ')}.`
          : 'Todas las comprobaciones disponibles resultaron óptimas.',
        observaciones: `Informe generado el ${fechaHoraLocal(informe.fecha)}.`,
        origenInforme: true
      };
      try {
        const lista = await leerColeccion('registro-fallas');
        lista.unshift(registro);
        await guardarColeccion('registro-fallas', lista);
        aviso('Informe guardado en el Registro de Fallas.');
      } catch (error) {
        aviso(String(error.message));
      }
    });
  }
}
