// ===== CARRITO PAGE JS =====
// Lee el carrito guardado en localStorage y lo muestra en la página

document.addEventListener('DOMContentLoaded', () => {
  cargarCarritoPage();
});

function cargarCarritoPage() {
  const carrito = JSON.parse(localStorage.getItem('gingerCart')) || [];
  const contenedor = document.getElementById('carritoItems');
  const countEl = document.getElementById('carritoCount');
  const resumenCountEl = document.getElementById('resumenCount');
  const subtotalEl = document.getElementById('resumenSubtotal');
  const totalEl = document.getElementById('resumenTotal');

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  if (countEl) countEl.textContent = totalItems;
  if (resumenCountEl) resumenCountEl.textContent = totalItems;

  if (carrito.length === 0) {
    contenedor.innerHTML = `
      <div class="carritopage-vacio">
        <p>Tu carrito está vacío.</p>
        <a href="../pags/productos.html" class="carritopage-btn-seguir">Seguir comprando</a>
      </div>`;
    if (subtotalEl) subtotalEl.textContent = 'RD$0';
    if (totalEl) totalEl.textContent = 'RD$0';
    return;
  }

  let html = '';
  let subtotal = 0;

  carrito.forEach((item, index) => {
    const itemTotal = item.precio * item.cantidad;
    subtotal += itemTotal;
    html += `
      <div class="carrito-item" data-index="${index}">
        <div class="carrito-item-producto" style="display: flex; gap: 15px; align-items: center;">
          <!-- CORRECCIÓN: la imagen del producto reserva espacio antes de cargarse. -->
          <img src="${item.imagen || '../img/logo2.webp'}" alt="${item.nombre}" width="60" height="60" sizes="60px" style="width: 60px; height: 60px; border-radius: 4px; object-fit: cover;" decoding="async" loading="lazy">
          <div>
            <p class="carrito-item-nombre" style="margin: 0; font-weight: 500;">${item.nombre}</p>
            <p class="carrito-item-precio-unit" style="margin: 5px 0 0 0; color: #777;">RD$${item.precio.toLocaleString()}</p>
          </div>
        </div>
        <p class="carrito-item-total">RD$${itemTotal.toLocaleString()}</p>
        <div class="carrito-item-acciones">
          <div class="carrito-cantidad-control">
            <button class="carrito-cantidad-btn" aria-label="Disminuir cantidad de ${item.nombre}" onclick="cambiarCantidadPage(${index}, -1)">−</button>
            <span class="carrito-cantidad-num">${item.cantidad}</span>
            <button class="carrito-cantidad-btn" aria-label="Aumentar cantidad de ${item.nombre}" onclick="cambiarCantidadPage(${index}, 1)">+</button>
          </div>
          <button class="carrito-eliminar" aria-label="Eliminar ${item.nombre} del carrito" onclick="eliminarItemPage(${index})">
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><polyline points="3,6 5,6 21,6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      </div>`;
  });

  contenedor.innerHTML = html;

  if (subtotalEl) subtotalEl.textContent = `RD$${subtotal.toLocaleString()}`;
  if (totalEl) totalEl.textContent = `RD$${subtotal.toLocaleString()}`;
}

function cambiarCantidadPage(index, valor) {
  const carrito = JSON.parse(localStorage.getItem('gingerCart')) || [];
  carrito[index].cantidad += valor;
  if (carrito[index].cantidad <= 0) carrito.splice(index, 1);
  localStorage.setItem('gingerCart', JSON.stringify(carrito));
  cargarCarritoPage();
  if (typeof actualizarCarrito === 'function') actualizarCarrito();
}

function eliminarItemPage(index) {
  const carrito = JSON.parse(localStorage.getItem('gingerCart')) || [];
  carrito.splice(index, 1);
  localStorage.setItem('gingerCart', JSON.stringify(carrito));
  cargarCarritoPage();
  if (typeof actualizarCarrito === 'function') actualizarCarrito();
}

function actualizarBadge() {
  const carrito = JSON.parse(localStorage.getItem('gingerCart')) || [];
  const total = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = total;
}