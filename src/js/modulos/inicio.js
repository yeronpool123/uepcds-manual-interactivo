/**
 * inicio.js — M1: Panel principal.
 * Portada con titular gradient bold, tarjetas de acceso a los módulos
 * con iconos SVG, franja de datos del proyecto y llamado a la acción
 * «Iniciar diagnóstico».
 */

import { meta } from '../core/estado.js';
import { icono } from '../core/icons.js';
import { escapar, entradaEscalonada } from '../core/utils.js';

const MODULOS = [
  { ruta: '/diagnostico', icono: 'scan-search', titulo: 'Diagnóstico del equipo', texto: 'Análisis real de esta computadora en tres profundidades: Rápido, Medio y Profundo, con informe exportable a PDF.' },
  { ruta: '/sintomas', icono: 'life-buoy', titulo: 'Clasificador de fallas', texto: 'Responde el cuestionario guiado por síntomas y el sistema te lleva del problema a la ficha técnica correspondiente.' },
  { ruta: '/fichas', icono: 'file-text', titulo: 'Fichas técnicas', texto: 'Las fallas más frecuentes de la institución con sus procedimientos de corrección paso a paso y recursos de apoyo con QR.' },
  { ruta: '/manual', icono: 'book-open', titulo: 'Manual completo', texto: 'El manual técnico completo consultable dentro del sistema, con su versión imprimible en PDF.' },
  { ruta: '/registro', icono: 'clipboard-list', titulo: 'Registro de fallas', texto: 'Registra los casos atendidos, consulta por categoría y fecha, y exporta la evidencia en CSV.' },
  { ruta: '/checklist', icono: 'activity', titulo: 'Checklist de diagnóstico', texto: 'Los 10 pasos de verificación del Anexo B antes de aplicar cualquier procedimiento de corrección.' },
  { ruta: '/validacion', icono: 'star', titulo: 'Validación del manual', texto: 'Valora el manual en 6 criterios con escala de 1 a 5 y consulta el resumen agregado.' },
  { ruta: '/glosario', icono: 'search', titulo: 'Glosario', texto: 'Los términos técnicos del manual con definiciones claras y buscador instantáneo.' },
  { ruta: '/recursos', icono: 'qr-code', titulo: 'Recursos y códigos QR', texto: 'Galería de recursos oficiales con códigos QR generados en el navegador y descargables.' },
  { ruta: '/acerca', icono: 'graduation-cap', titulo: 'Acerca del proyecto', texto: 'Créditos institucionales, flujo de atención, categorías de fallas y supuestos honestos del análisis.' }
];

/** Vista del panel principal. */
export async function render(app) {
  app.innerHTML = `
    <section class="contenedor">
      <div class="hero">
        <p class="kicker">${escapar(meta.institucionCorta)} · Proyecto de grado · ${escapar(meta.periodo)}</p>
        <h1><span class="titulo-gradient">El manual de las computadoras de tu institución</span></h1>
        <p class="entradilla">
          Así como al comprar un televisor recibes un manual de uso, aquí tienes el manual de los equipos
          informáticos de la ${escapar(meta.institucion)}: detecta la falla, consulta su ficha técnica,
          aplica la corrección guiada y registra el caso. Incluye un análisis real de la computadora
          donde abres el sistema.
        </p>
        <div class="acciones">
          <a href="#/diagnostico" class="boton boton-primario">${icono('scan-search')} Iniciar diagnóstico</a>
          <a href="#/sintomas" class="boton boton-secundario">${icono('life-buoy')} Tengo una falla ahora</a>
        </div>
      </div>

      <div class="franja-datos">
        <div><span class="etiqueta">Autora</span><span class="valor">${escapar(meta.autora)}</span></div>
        <div><span class="etiqueta">Especialidad</span><span class="valor">${escapar(meta.curso)} — Paralelo «${escapar(meta.paralelo)}»</span></div>
        <div><span class="etiqueta">Institución</span><span class="valor">${escapar(meta.institucion)} — ${escapar(meta.ubicacion)}</span></div>
        <div><span class="etiqueta">Asesora</span><span class="valor">${escapar(meta.asesora)}</span></div>
      </div>

      <hr class="separador" />

      <div class="cabecera-modulo">
        <h2 class="titulo-gradient">Todos los módulos del sistema</h2>
        <p class="entradilla">Cada módulo está completo y funcional: se inicia, ejecuta su función real y entrega un resultado comprobable.</p>
      </div>
      <div class="rejilla-modulos" id="rejilla">
        ${MODULOS.map((m) => `
          <a class="tarjeta-modulo" href="#${m.ruta}">
            <span class="icono-modulo">${icono(m.icono)}</span>
            <h3>${escapar(m.titulo)}</h3>
            <p>${escapar(m.texto)}</p>
            <span class="ir">Abrir módulo ${icono('arrow-right')}</span>
          </a>`).join('')}
      </div>
    </section>`;

  entradaEscalonada(app.querySelector('#rejilla'));
}
