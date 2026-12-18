/* CORRECCIÓN: aislar el catálogo y omitir su inicialización en páginas sin listado. */
(() => {
// ── FILTRO POR PRECIO ──
const filtroBtns = document.querySelectorAll('.filtro-btn');
const grid = document.getElementById('productosGrid');
if (!grid) return;
const count = document.getElementById('productosCount');
const pagination = document.getElementById('productosPagination');
const pageSize = 8;
const cards = Array.from(grid.querySelectorAll('.producto-card'));
let currentPage = 1;

function renderProducts(page) {
  const pageCount = pagination ? Math.ceil(cards.length / pageSize) : 1;
  currentPage = Math.max(1, Math.min(page, pageCount));

  cards.forEach((card, index) => {
    card.hidden = Boolean(pagination) && (index < (currentPage - 1) * pageSize || index >= currentPage * pageSize);
  });
  if (count) count.textContent = `${cards.length} productos`;

  if (!pagination) return;
  pagination.replaceChildren();
  if (pageCount <= 1) return;

  const addButton = (label, pageNumber, disabled, current = false) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `productos-pagination-btn${current ? ' active' : ''}`;
    button.textContent = label;
    button.disabled = disabled;
    button.setAttribute('aria-label', label === 'Anterior' || label === 'Siguiente' ? `Página ${label.toLowerCase()}` : `Página ${label}`);
    if (current) button.setAttribute('aria-current', 'page');
    button.addEventListener('click', () => renderProducts(pageNumber));
    pagination.appendChild(button);
  };

  addButton('Anterior', currentPage - 1, currentPage === 1);
  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    addButton(String(pageNumber), pageNumber, false, pageNumber === currentPage);
  }
  addButton('Siguiente', currentPage + 1, currentPage === pageCount);
}

filtroBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filtroBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const orden = btn.dataset.orden;
    cards.sort((a, b) => {
      const pa = parseFloat(a.dataset.precio);
      const pb = parseFloat(b.dataset.precio);
      if (orden === 'asc') return pa - pb;
      if (orden === 'desc') return pb - pa;
      return 0;
    });

    cards.forEach(card => grid.appendChild(card));
    renderProducts(1);
  });
});

renderProducts(1);
})();