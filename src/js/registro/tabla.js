/**
 * tabla.js — M6: Registro Digital de Fallas (Anexo C digitalizado).
 * Formulario con fecha real del sistema, tabla con búsqueda y filtros,
 * exportación CSV con BOM UTF-8 y persistencia local (S-13).
 */

import { escapar, fechaCorta, aviso, uid } from '../core/utils.js';
import { icono } from '../core/icons.js';
import { leerColeccion, guardarColeccion } from '../core/store.js';
import { datos } from '../core/estado.js';

const COLECCION = 'registro-fallas';

export async function render(app) {
  const { categorias } = await datos('meta.json');
  const estadoSugerido = (window.__consultaRuta && window.__consultaRuta.get('estado')) || '';
  const nombreCategoria = (id) => categorias.find((c) => c.id === id)?.nombre || id;

  app.innerHTML = `
    <section class="contenedor seccion">
      <div class="cabecera-modulo">
        <span class="rotulo-seccion">${icono('clipboard-list')} Anexo C digitalizado</span>
        <h2 class="titulo-gradient">Registro digital de fallas atendidas</h2>
        <p class="entradilla">
          Documenta cada caso atendido: fecha real, aula o equipo, falla observada, categoría, acción realizada y
          observaciones. Los datos se guardan únicamente en este dispositivo y puedes exportarlos como evidencia en CSV.
        </p>
      </div>

      <div class="tarjeta" style="margin-bottom:32px">
        <h3>${icono('plus')} Registrar un caso</h3>
        ${estadoSugerido ? `<p style="color:var(--text-muted);font-size:.88rem;margin-top:6px">Estado sugerido desde el flujo: <strong>${estadoSugerido === 'resuelto' ? 'resuelto' : 'pendiente / escalado'}</strong>. La tabla refleja el caso que registres.</p>` : ''}
        <form id="form-registro" class="formulario-rejilla" style="margin-top:16px">
          <div class="campo">
            <label for="reg-fecha">Fecha</label>
            <input type="date" id="reg-fecha" required />
          </div>
          <div class="campo">
            <label for="reg-aula">Aula o equipo</label>
            <input type="text" id="reg-aula" required maxlength="80" placeholder="Ej. Laboratorio 2 — PC-07" />
          </div>
          <div class="campo">
            <label for="reg-categoria">Categoría de la falla</label>
            <select id="reg-categoria" required>
              ${categorias.map((c) => `<option value="${c.id}">${escapar(c.nombre)}</option>`).join('')}
            </select>
          </div>
          <div class="campo" style="grid-column:1/-1">
            <label for="reg-falla">Falla observada</label>
            <input type="text" id="reg-falla" required maxlength="160" placeholder="Ej. Excel no responde al abrir un archivo" />
          </div>
          <div class="campo" style="grid-column:1/-1">
            <label for="reg-accion">Acción realizada</label>
            <input type="text" id="reg-accion" maxlength="200" placeholder="Ej. Reinicio del equipo y reparación rápida de Office" />
          </div>
          <div class="campo" style="grid-column:1/-1">
            <label for="reg-observaciones">Observaciones</label>
            <textarea id="reg-observaciones" maxlength="500" placeholder="Detalle adicional del caso (opcional)"></textarea>
          </div>
          <div style="grid-column:1/-1;display:flex;gap:12px">
            <button type="submit" class="boton boton-primario">${icono('check-circle')} Guardar registro</button>
          </div>
        </form>
      </div>

      <div class="filtros-registro">
        <input type="search" id="buscar-registro" placeholder="Buscar por palabra…" aria-label="Buscar registros" />
        <select id="filtro-categoria" aria-label="Filtrar por categoría">
          <option value="">Todas las categorías</option>
          ${categorias.map((c) => `<option value="${c.id}">${escapar(c.nombre)}</option>`).join('')}
        </select>
        <input type="date" id="filtro-fecha" aria-label="Filtrar por fecha" />
        <button type="button" class="boton boton-secundario boton-pequeno" id="btn-limpiar">${icono('x')} Limpiar filtros</button>
        <button type="button" class="boton boton-primario boton-pequeno" id="btn-csv" style="margin-left:auto">${icono('download')} Exportar CSV</button>
      </div>

      <div class="tarjeta" style="overflow-x:auto" id="zona-tabla"></div>
    </section>`;

  const campoFecha = app.querySelector('#reg-fecha');
  campoFecha.value = fechaCorta(); // fecha real del sistema

  const form = app.querySelector('#form-registro');
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const registro = {
      id: uid(),
      fecha: new Date(campoFecha.value + 'T12:00:00').toISOString(),
      aula: app.querySelector('#reg-aula').value.trim(),
      falla: app.querySelector('#reg-falla').value.trim(),
      categoria: app.querySelector('#reg-categoria').value,
      accion: app.querySelector('#reg-accion').value.trim(),
      observaciones: app.querySelector('#reg-observaciones').value.trim()
    };
    try {
      const lista = await leerColeccion(COLECCION);
      lista.unshift(registro);
      await guardarColeccion(COLECCION, lista);
      aviso('Registro guardado en este dispositivo.');
      form.reset();
      campoFecha.value = fechaCorta();
      pintarTabla();
    } catch (error) {
      aviso(String(error.message));
    }
  });

  const buscador = app.querySelector('#buscar-registro');
  const filtroCat = app.querySelector('#filtro-categoria');
  const filtroFecha = app.querySelector('#filtro-fecha');
  [buscador, filtroCat, filtroFecha].forEach((el) => el.addEventListener('input', pintarTabla));
  app.querySelector('#btn-limpiar').addEventListener('click', () => {
    buscador.value = ''; filtroCat.value = ''; filtroFecha.value = '';
    pintarTabla();
  });

  app.querySelector('#btn-csv').addEventListener('click', exportarCSV);

  const zona = app.querySelector('#zona-tabla');
  zona.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('[data-eliminar]');
    if (!boton) return;
    const id = boton.dataset.eliminar;
    const lista = await leerColeccion(COLECCION);
    const nueva = lista.filter((r) => r.id !== id);
    await guardarColeccion(COLECCION, nueva);
    aviso('Registro eliminado.');
    pintarTabla();
  });

  async function registrosFiltrados() {
    const lista = await leerColeccion(COLECCION);
    const texto = buscador.value.trim().toLowerCase();
    return lista.filter((r) => {
      const coincideTexto = !texto || [r.aula, r.falla, r.accion, r.observaciones].some((campo) => (campo || '').toLowerCase().includes(texto));
      const coincideCat = !filtroCat.value || r.categoria === filtroCat.value;
      const coincideFecha = !filtroFecha.value || fechaCorta(r.fecha) === filtroFecha.value;
      return coincideTexto && coincideCat && coincideFecha;
    });
  }

  async function pintarTabla() {
    const registros = await registrosFiltrados();
    if (!registros.length) {
      zona.innerHTML = `
        <div class="vacio-amable">
          ${icono('clipboard-list')}
          <h3>Todavía no hay registros que mostrar</h3>
          <p>Cuando atiendas una falla, regístrala aquí: la institución dispondrá de evidencia para priorizar futuras fichas.</p>
        </div>`;
      return;
    }
    zona.innerHTML = `
      <table class="tabla-registro">
        <thead><tr><th>Fecha</th><th>Aula / equipo</th><th>Falla observada</th><th>Categoría</th><th class="ocultar-movil">Acción realizada</th><th></th></tr></thead>
        <tbody>
          ${registros.map((r) => `
            <tr>
              <td class="metrica-mono" style="white-space:nowrap">${fechaCorta(r.fecha)}</td>
              <td>${escapar(r.aula)}</td>
              <td><strong>${escapar(r.falla)}</strong>${r.observaciones ? `<br><span style="color:var(--text-muted);font-size:.8rem">${escapar(r.observaciones)}</span>` : ''}</td>
              <td><span class="badge">${escapar(nombreCategoria(r.categoria))}</span></td>
              <td class="ocultar-movil">${escapar(r.accion || '—')}</td>
              <td><button type="button" class="boton boton-fantasma boton-pequeno" data-eliminar="${r.id}" aria-label="Eliminar registro">${icono('trash-2')}</button></td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  }

  async function exportarCSV() {
    const registros = await registrosFiltrados();
    if (!registros.length) { aviso('No hay registros para exportar con los filtros actuales.'); return; }
    const filas = [
      ['Fecha', 'Aula o equipo', 'Falla observada', 'Categoria', 'Accion realizada', 'Observaciones'],
      ...registros.map((r) => [fechaCorta(r.fecha), r.aula, r.falla, nombreCategoria(r.categoria), r.accion || '', r.observaciones || ''])
    ];
    const csv = '\uFEFF' + filas.map((fila) => fila.map((celda) => `"${String(celda).replaceAll('"', '""')}"`).join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `registro-fallas-uepcds-${fechaCorta()}.csv`;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
    aviso('CSV exportado: se abre en Excel con acentos correctos.');
  }

  await pintarTabla();
}
