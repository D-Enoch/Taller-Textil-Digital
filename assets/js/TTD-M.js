import { cargarLogosTTDM, guardarLogosTTDM } from './TTD-M-store.mjs?v=1';

const $ = id => document.getElementById(id);
let items = [];
let statusMessage = '';
let statusIsError = false;
const tiposPermitidos = new Set(['image/png', 'image/jpeg', 'image/webp']);

function setStatus(message, isError = false) {
  statusMessage = message;
  statusIsError = isError;
  updateStatus();
}

function updateStatus() {
  const total = items.length;
  $('status').textContent = statusMessage || (total
    ? `${total} ${total === 1 ? 'logo añadido' : 'logos añadidos'} a TTD-M.`
    : 'Añade imágenes para comenzar en TTD-M.');
  $('status').classList.toggle('status-error', statusIsError);
  const hojas = Math.ceil(total / getPageCapacity());
  $('count').textContent = total ? `${hojas} ${hojas === 1 ? 'hoja' : 'hojas'}` : '';
  $('print').disabled = total === 0;
  $('clear').disabled = total === 0;
}

function getSettings() {
  const cols = Math.max(1, Math.min(6, Number($('cols').value) || 2));
  const rows = Math.max(1, Math.min(10, Number($('rows').value) || 5));
  return { cols, rows, capacity: cols * rows };
}

function getPageCapacity() {
  return getSettings().capacity;
}

function render() {
  const { cols, capacity } = getSettings();
  const paper = $('paper').value;
  const dimensions = {
    letter: ['215.9mm', '279.4mm'],
    a4: ['210mm', '297mm'],
    legal: ['215.9mm', '355.6mm']
  }[paper];
  document.documentElement.style.setProperty('--page-width', dimensions[0]);
  document.documentElement.style.setProperty('--page-height', dimensions[1]);

  const pages = $('pages');
  pages.replaceChildren();
  document.getElementById('page-style')?.remove();
  const pageStyle = document.createElement('style');
  pageStyle.id = 'page-style';
  pageStyle.textContent = `@page{size:${dimensions.join(' ')};margin:0}`;
  document.head.append(pageStyle);

  for (let offset = 0; offset < items.length; offset += capacity) {
    const pageItems = items.slice(offset, offset + capacity);
    const pageCols = Math.min(cols, pageItems.length);
    const pageRows = Math.ceil(pageItems.length / pageCols);
    const page = document.createElement('article');
    page.className = 'page';
    const heading = document.createElement('h2');
    heading.textContent = $('heading').value || 'MUESTRARIO DE LOGOS';
    const info = document.createElement('p');
    info.className = 'page-info';
    info.textContent = `Pedido: ${$('order').value || '—'}   ·   Fecha: __________`;

    const grid = document.createElement('div');
    grid.className = 'cells';
    grid.style.gridTemplateColumns = `repeat(${pageCols},minmax(0,1fr))`;
    grid.style.gridTemplateRows = `repeat(${pageRows},minmax(0,1fr))`;

    pageItems.forEach((item, index) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      const image = document.createElement('img');
      image.src = item.url;
      image.alt = item.nombre;
      cell.append(image);

      if ($('names').checked) {
        const name = document.createElement('span');
        name.className = 'cell-name';
        name.textContent = `${offset + index + 1}. ${item.nombre}`;
        cell.append(name);
      }

      if ($('checks').checked) {
        const checks = document.createElement('span');
        checks.className = 'cell-checks';
        checks.textContent = '□ Listo   □ Falta   Cant: ____';
        cell.append(checks);
      }

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove-item';
      remove.textContent = 'Quitar';
      remove.dataset.removeIndex = String(offset + index);
      remove.setAttribute('aria-label', `Quitar ${item.nombre}`);
      cell.append(remove);
      grid.append(cell);
    });

    const footer = document.createElement('footer');
    footer.textContent = `Responsable: __________________   ·   Página ${Math.floor(offset / capacity) + 1} / ${Math.ceil(items.length / capacity)}`;
    page.append(heading, info, grid, footer);
    pages.append(page);
  }
  updateStatus();
}

async function guardarCambios(mensaje) {
  try {
    await guardarLogosTTDM(items);
    render();
    setStatus(mensaje);
    return true;
  } catch (error) {
    console.error('No se pudo guardar TTD-M:', error);
    render();
    setStatus('No se pudo guardar TTD-M en este dispositivo. Revisa el almacenamiento disponible e inténtalo de nuevo.', true);
    return false;
  }
}

async function añadirArchivos(files) {
  if (!files.length) return;
  const aceptados = files.filter(file => tiposPermitidos.has(file.type));
  const rechazados = files.length - aceptados.length;
  if (!aceptados.length) {
    setStatus('Formato no válido. Usa imágenes PNG, JPEG o WebP.', true);
    return;
  }

  aceptados.forEach(file => {
    items.push({
      nombre: file.name.replace(/\.[^.]+$/, ''),
      blob: file,
      url: URL.createObjectURL(file)
    });
  });

  const guardado = await guardarCambios(`${aceptados.length} ${aceptados.length === 1 ? 'logo añadido' : 'logos añadidos'} a TTD-M.`);
  if (guardado && rechazados) {
    setStatus(`${aceptados.length} ${aceptados.length === 1 ? 'logo añadido' : 'logos añadidos'}; se omitieron ${rechazados} archivo(s). Usa PNG, JPEG o WebP.`);
  }
}

$('batch').addEventListener('change', event => {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  añadirArchivos(files);
});

$('pages').addEventListener('click', async event => {
  const button = event.target.closest('[data-remove-index]');
  if (!button) return;
  const [removed] = items.splice(Number(button.dataset.removeIndex), 1);
  if (removed) URL.revokeObjectURL(removed.url);
  await guardarCambios('Logo quitado de TTD-M.');
});

$('clear').addEventListener('click', async () => {
  items.forEach(item => URL.revokeObjectURL(item.url));
  items = [];
  await guardarCambios('TTD-M vaciado.');
});

for (const id of ['heading', 'order', 'paper', 'cols', 'rows', 'names', 'checks']) {
  $(id).addEventListener('input', render);
  $(id).addEventListener('change', render);
}

$('print').addEventListener('click', () => {
  if (items.length) window.print();
});

async function iniciar() {
  try {
    const guardados = await cargarLogosTTDM();
    items = guardados.map(logo => ({
      nombre: logo.nombre,
      blob: logo.blob,
      url: URL.createObjectURL(logo.blob)
    }));
    render();
    if (items.length) setStatus(`${items.length} ${items.length === 1 ? 'logo restaurado' : 'logos restaurados'} desde este dispositivo.`);
  } catch (error) {
    console.error('No se pudo cargar TTD-M guardado:', error);
    render();
    setStatus('No se pudo cargar TTD-M guardado en este dispositivo.', true);
  }
}

window.addEventListener('pagehide', () => {
  items.forEach(item => URL.revokeObjectURL(item.url));
}, { once: true });

iniciar();
