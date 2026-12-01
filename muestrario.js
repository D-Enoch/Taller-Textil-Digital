const $ = id => document.getElementById(id);
let items = [];

function updateStatus() {
  const total = items.length;
  $('status').textContent = total
    ? `${total} ${total === 1 ? 'logo añadido' : 'logos añadidos'} al muestrario.`
    : 'Añade imágenes para comenzar tu muestrario.';
  $('count').textContent = total ? `${Math.ceil(total / getPageCapacity())} ${Math.ceil(total / getPageCapacity()) === 1 ? 'hoja' : 'hojas'}` : '';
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
  const { cols, rows, capacity } = getSettings();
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
    const page = document.createElement('article');
    page.className = 'page';
    const heading = document.createElement('h2');
    heading.textContent = $('heading').value || 'MUESTRARIO DE LOGOS';
    const info = document.createElement('p');
    info.className = 'page-info';
    info.textContent = `Pedido: ${$('order').value || '—'}   ·   Fecha: __________`;

    const grid = document.createElement('div');
    grid.className = 'cells';
    grid.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    grid.style.gridTemplateRows = `repeat(${rows},minmax(0,1fr))`;

    items.slice(offset, offset + capacity).forEach((item, index) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      const image = document.createElement('img');
      image.src = item.url;
      image.alt = item.name;
      cell.append(image);

      if ($('names').checked) {
        const name = document.createElement('span');
        name.className = 'cell-name';
        name.textContent = `${offset + index + 1}. ${item.name}`;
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
      remove.setAttribute('aria-label', `Quitar ${item.name}`);
      remove.onclick = () => {
        URL.revokeObjectURL(item.url);
        items = items.filter(candidate => candidate !== item);
        render();
      };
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

$('batch').addEventListener('change', event => {
  for (const file of event.target.files) {
    items.push({
      name: file.name.replace(/\.[^.]+$/, ''),
      url: URL.createObjectURL(file)
    });
  }
  event.target.value = '';
  render();
});

$('clear').addEventListener('click', () => {
  items.forEach(item => URL.revokeObjectURL(item.url));
  items = [];
  render();
});

for (const id of ['heading', 'order', 'paper', 'cols', 'rows', 'names', 'checks']) {
  $(id).addEventListener('input', render);
  $(id).addEventListener('change', render);
}

$('print').addEventListener('click', () => {
  if (items.length) window.print();
});

render();
