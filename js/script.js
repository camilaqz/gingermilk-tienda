// ==========================================
// ── 1. HAMBURGER + DRAWER (MENÚ MÓVIL) ──
// ==========================================
const hamburger = document.getElementById('hamburger');
const menuDrawer = document.getElementById('menuDrawer');
const drawerBackdrop = document.getElementById('drawerBackdrop');
const drawerClose = document.getElementById('drawerClose');

/* CORRECCIÓN: sincroniza el menú visible, el estado accesible y la navegación por teclado. */
function toggleDrawer(open) {
  const wasOpen = menuDrawer && menuDrawer.classList.contains('open');
  if (hamburger) {
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  }
  if (menuDrawer) {
    menuDrawer.classList.toggle('open', open);
    menuDrawer.setAttribute('aria-hidden', String(!open));
    menuDrawer.inert = !open;
  }
  if (!open && wasOpen && hamburger) hamburger.focus();
}

if (hamburger) {
  hamburger.addEventListener('click', () => toggleDrawer(!menuDrawer.classList.contains('open')));
}
if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => toggleDrawer(false));
if (drawerClose) drawerClose.addEventListener('click', () => toggleDrawer(false));

document.querySelectorAll('.drawer-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const submenu = document.getElementById(targetId);
    if (!submenu) return;
    const isOpen = submenu.classList.contains('open');
    document.querySelectorAll('.drawer-submenu').forEach(s => {
      s.classList.remove('open');
      s.setAttribute('aria-hidden', 'true');
      s.inert = true;
    });
    document.querySelectorAll('.drawer-toggle').forEach(b => {
      b.classList.remove('open');
      b.setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      submenu.classList.add('open');
      submenu.setAttribute('aria-hidden', 'false');
      submenu.inert = false;
      btn.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

// ==========================================
// ── 2. SEARCH OVERLAY (BUSCADOR) ──
// ==========================================
const searchBtn = document.getElementById('searchBtn');
const searchOverlay = document.getElementById('searchOverlay');
const searchClose = document.getElementById('searchClose');
const searchInput = document.getElementById('searchInput');
const searchBackdrop = document.getElementById('searchBackdrop');
let searchFocusTimeout;

function toggleSearch(open) {
  if (!searchOverlay) return;
  const wasOpen = searchOverlay.classList.contains('open');
  searchOverlay.classList.toggle('open', open);
  searchOverlay.setAttribute('aria-hidden', String(!open));
  searchOverlay.inert = !open;
  if (searchBtn) searchBtn.setAttribute('aria-expanded', String(open));
  if (searchFocusTimeout) clearTimeout(searchFocusTimeout);
  if (open && searchInput) {
    searchFocusTimeout = setTimeout(() => {
      if (searchOverlay.classList.contains('open')) searchInput.focus();
    }, 300);
  }
  if (!open && wasOpen && searchBtn) searchBtn.focus();
}

if (searchBtn) {
  searchBtn.addEventListener('click', () => toggleSearch(true));
}

if (searchClose) searchClose.addEventListener('click', () => toggleSearch(false));
if (searchBackdrop) searchBackdrop.addEventListener('click', () => toggleSearch(false));
if (searchOverlay) {
  searchOverlay.addEventListener('click', (e) => {
    if (e.target === searchOverlay) toggleSearch(false);
  });
}

// ==========================================
// ── 3. CARRITO DRAWER (INTERFAZ) ──
// ==========================================
const cartBtn = document.getElementById('cartBtn');
const cartBadge = document.getElementById('cartBadge');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartClose = document.getElementById('cartClose');

function abrirCarrito() {
  if (cartDrawer) {
    cartDrawer.classList.add('abierto');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartDrawer.inert = false;
  }
  if (cartBtn) cartBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function cerrarCarrito() {
  const wasOpen = cartDrawer && cartDrawer.classList.contains('abierto');
  if (cartDrawer) {
    cartDrawer.classList.remove('abierto');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartDrawer.inert = true;
  }
  if (cartBtn) {
    cartBtn.setAttribute('aria-expanded', 'false');
    if (wasOpen) cartBtn.focus();
  }
  document.body.style.overflow = '';
}

if (cartBtn) cartBtn.addEventListener('click', abrirCarrito);
if (cartClose) cartClose.addEventListener('click', cerrarCarrito);
if (cartBackdrop) cartBackdrop.addEventListener('click', cerrarCarrito);

// ── CERRAR CON TECLA ESC ──
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    toggleSearch(false);
    toggleDrawer(false);
    cerrarCarrito();
  }
});

document.querySelectorAll('.enlace-fantasma').forEach(link => {
  const card = link.closest('.producto-card');
  const productName = card && card.querySelector('.producto-nombre');
  if (productName) link.setAttribute('aria-label', `Ver detalles de ${productName.textContent.trim()}`);
});

document.querySelectorAll('.col-card').forEach(card => {
  const heading = card.querySelector('.col-title');
  const link = card.querySelector('.col-link');
  if (heading && link) link.setAttribute('aria-label', `Comprar ahora: ${heading.textContent.trim()}`);
});

document.querySelectorAll('.hero-btn').forEach(link => {
  link.setAttribute('aria-label', 'Comprar ahora: productos Ginger Milk');
});

// ── BOTÓN MI CUENTA ──
window.leerRespuestaApi = async (response) => {
  const contentType = response.headers.get('content-type') || '';
  const crearErrorFormato = () => {
    const error = new Error('La API no respondió en formato JSON.');
    error.name = 'ApiResponseFormatError';
    return error;
  };
  if (!contentType.toLowerCase().includes('application/json')) {
    throw crearErrorFormato();
  }
  try {
    return await response.json();
  } catch {
    throw crearErrorFormato();
  }
};

const userBtn = document.getElementById('userbtn') || Array.from(document.querySelectorAll('.nav-right .icon-btn')).find(button => /cuenta/i.test(button.getAttribute('aria-label') || ''));
if (userBtn) {
  const leerUsuarioActual = () => {
    try {
      return JSON.parse(localStorage.getItem('usuarioLogueado') || 'null');
    } catch (error) {
      console.error('No se pudo leer la sesión guardada:', error);
      return null;
    }
  };
  const usuarioActual = leerUsuarioActual();
  const navRight = userBtn.closest('.nav-right');
  const drawerPanel = document.querySelector('.drawer-panel');
  const areasPorRol = {
    administrator: 'Permisos BD: acceso total',
    employee: 'Permisos BD: Productos · Clientes · Pedidos',
    courier: 'Permisos BD: Clientes · Envíos · Pedidos',
    customer: 'Compra y pedidos'
  };
  userBtn.removeAttribute('onclick');
  userBtn.title = usuarioActual
    ? `${usuarioActual.nombre} · ${usuarioActual.roleLabel || 'Cliente'}`
    : 'Iniciar sesión';
  userBtn.setAttribute('aria-label', userBtn.title);

  if (usuarioActual && usuarioActual.token && drawerPanel && !drawerPanel.querySelector('[data-dashboard-link]')) {
    const dashboardLink = document.createElement('a');
    dashboardLink.className = 'drawer-nav-item';
    dashboardLink.dataset.dashboardLink = 'true';
    dashboardLink.href = usuarioActual.role === 'customer'
      ? '/dashboard_cliente.html'
      : usuarioActual.role === 'administrator'
        ? '/dashboard_admin.html'
        : '/pags/panel-interno.html';
    dashboardLink.textContent = 'Dashboard';
    const homeLink = drawerPanel.querySelector('a.drawer-nav-item');
    if (homeLink) homeLink.insertAdjacentElement('afterend', dashboardLink);
    else drawerPanel.appendChild(dashboardLink);
  }

  const cerrarSesion = async () => {
    const usuario = leerUsuarioActual();
    try {
      if (usuario && usuario.token) {
        const response = await fetch('/api/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${usuario.token}` }
        });
        if (!response.ok && response.status !== 401) {
          throw new Error(`El servidor no pudo cerrar la sesión (${response.status}).`);
        }
      }
    } catch (error) {
      console.error('No se pudo notificar el cierre de sesión al servidor:', error);
      window.alert('No se pudo cerrar la sesión. Comprueba la conexión e inténtalo de nuevo.');
      return;
    }
    localStorage.removeItem('usuarioLogueado');
    window.location.reload();
  };

  if (usuarioActual && navRight) {
    const roleStatus = document.createElement('span');
    roleStatus.className = 'role-status';
    roleStatus.textContent = `${usuarioActual.roleLabel || 'Cliente'} · ${areasPorRol[usuarioActual.role] || 'Acceso de cliente'}`;
    roleStatus.setAttribute('aria-label', `Permisos: ${roleStatus.textContent}`);
    navRight.insertBefore(roleStatus, userBtn);

    const logoutButton = document.createElement('button');
    logoutButton.type = 'button';
    logoutButton.className = 'session-logout';
    logoutButton.textContent = 'Cerrar sesión';
    logoutButton.addEventListener('click', cerrarSesion);
    navRight.insertBefore(logoutButton, userBtn.nextSibling);
  }

  const perfilOverlay = document.createElement('div');
  perfilOverlay.className = 'account-overlay';
  perfilOverlay.hidden = true;
  perfilOverlay.setAttribute('role', 'presentation');
  perfilOverlay.innerHTML = `
    <section class="account-panel" role="dialog" aria-modal="true" aria-labelledby="accountTitle">
      <button type="button" class="account-close" aria-label="Cerrar perfil">×</button>
      <h2 id="accountTitle">Mi cuenta</h2>
      <p class="account-message" aria-live="polite">Cargando información de la cuenta…</p>
      <dl class="account-details"></dl>
    </section>`;
  document.body.appendChild(perfilOverlay);

  const cerrarPerfil = () => {
    perfilOverlay.hidden = true;
  };
  perfilOverlay.querySelector('.account-close').addEventListener('click', cerrarPerfil);
  perfilOverlay.addEventListener('click', event => {
    if (event.target === perfilOverlay) cerrarPerfil();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !perfilOverlay.hidden) cerrarPerfil();
  });

  const mostrarPerfil = async () => {
    const usuario = leerUsuarioActual();
    if (!usuario || !usuario.token) {
      const loginPath = window.location.pathname.includes('/subpags/')
        ? '../pags/iniciarsesion.html'
        : window.location.pathname.includes('/pags/')
          ? 'iniciarsesion.html'
          : 'pags/iniciarsesion.html';
      window.location.href = loginPath;
      return;
    }

    perfilOverlay.hidden = false;
    const mensaje = perfilOverlay.querySelector('.account-message');
    const detalles = perfilOverlay.querySelector('.account-details');
    mensaje.textContent = 'Cargando información de la cuenta…';
    detalles.replaceChildren();

    try {
      const response = await fetch('/api/cuenta', {
        headers: { Authorization: `Bearer ${usuario.token}` }
      });
      const data = await window.leerRespuestaApi(response);
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'No se pudo cargar la información de la cuenta.');
      }

      const cuenta = data.cuenta;
      const campos = [
        ['Nombre', [cuenta.nombre, cuenta.apellido].filter(Boolean).join(' ')],
        ['Correo', cuenta.correo],
        ['Cédula', cuenta.cedula],
        ['Teléfono', cuenta.telefono],
        ['Dirección', cuenta.direccion],
        ['Usuario', cuenta.role === 'customer' ? '' : cuenta.nombre],
        ['Tipo de cuenta', cuenta.roleLabel]
      ].filter(([, valor]) => valor);

      campos.forEach(([etiqueta, valor]) => {
        const term = document.createElement('dt');
        const definition = document.createElement('dd');
        term.textContent = etiqueta;
        definition.textContent = valor;
        detalles.append(term, definition);
      });

      if (Array.isArray(cuenta.permissions) && cuenta.permissions.length) {
        const term = document.createElement('dt');
        const definition = document.createElement('dd');
        term.textContent = 'Funciones permitidas';
        definition.textContent = cuenta.permissions.join(' · ');
        detalles.append(term, definition);
      }
      mensaje.textContent = '';
    } catch (error) {
      console.error('No se pudo cargar el perfil:', error);
      mensaje.textContent = error.name === 'ApiResponseFormatError' ? '' : error.message || 'No se pudo cargar la información de la cuenta.';
    }
  };

  userBtn.addEventListener('click', () => {
    if (leerUsuarioActual()) {
      mostrarPerfil();
      return;
    }
    const loginPath = window.location.pathname.includes('/subpags/')
      ? '../pags/iniciarsesion.html'
      : window.location.pathname.includes('/pags/')
        ? 'iniciarsesion.html'
        : 'pags/iniciarsesion.html';
    window.location.href = loginPath;
  });
}

// ==========================================
// ── 4. ELEMENTOS COMPLEMENTARIOS (UI) ──
// ==========================================
const timelineBtns = document.querySelectorAll('.timeline-btn');
const timelineSlides = document.querySelectorAll('.timeline-slide');

timelineBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const index = btn.dataset.index;
    timelineBtns.forEach(b => b.classList.remove('active'));
    timelineSlides.forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    if (timelineSlides[index]) timelineSlides[index].classList.add('active');
  });
});

const track = document.getElementById('rutinaTrack');
const cards = track ? track.querySelectorAll('.rutina-card') : [];
const prevBtn = document.getElementById('rutinaP');
const nextBtn = document.getElementById('rutinaN');
const dotsWrap = document.getElementById('rutinaDots');

// CORRECCIÓN: dar nombres comprensibles a los controles del carrusel.
if (prevBtn) prevBtn.setAttribute('aria-label', 'Ver productos anteriores');
if (nextBtn) nextBtn.setAttribute('aria-label', 'Ver productos siguientes');
cards.forEach(card => {
  const name = card.querySelector('.rutina-nombre');
  const button = card.querySelector('.rutina-btn');
  if (name && button) button.setAttribute('aria-label', `Ver detalles de ${name.textContent.trim()}`);
});

let current = 0;
const visible = () => window.innerWidth <= 500 ? 1 : window.innerWidth <= 900 ? 2 : 4;
const total = () => Math.ceil(cards.length / visible());

function buildDots() {
  if (!dotsWrap) return;
  dotsWrap.innerHTML = '';
  for (let i = 0; i < total(); i++) {
    const d = document.createElement('button');
    d.type = 'button';
    d.classList.add('rutina-dot');
    d.setAttribute('aria-label', `Ir a la página ${i + 1} de productos`);
    d.setAttribute('aria-pressed', i === current ? 'true' : 'false');
    if (i === current) d.classList.add('active');
    d.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(d);
  }
}

function goTo(index) {
  if (!track || cards.length === 0) return;
  current = Math.max(0, Math.min(index, total() - 1));
  const cardWidth = cards[0].offsetWidth + 16;
  track.style.transform = `translateX(-${current * visible() * cardWidth}px)`;
  if (dotsWrap) {
    dotsWrap.querySelectorAll('.rutina-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-pressed', i === current ? 'true' : 'false');
    });
  }
}

if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
window.addEventListener('resize', () => { buildDots(); goTo(0); });
buildDots();


// ========================================================
// ── 5. SISTEMA AUTOMÁTICO DE COMPRAS (CARRITO) ──
// ========================================================
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[href="#"]').forEach(link => {
    const label = link.textContent.trim();
    const normalizedLabel = label.toLowerCase();

    if (link.classList.contains('nav-center') || normalizedLabel === 'inicio') {
      link.href = '../pags/index.html';
    } else if (normalizedLabel === 'nuestra historia') {
      link.href = '../pags/nuestrahistoria.html';
    } else if (normalizedLabel === 'reseñas') {
            link.href = '../pags/nuestrahistoria.html#reseñas';
    } else if (normalizedLabel === 'iniciar sesión') {
      link.href = '../pags/iniciarsesion.html';
    } else if (link.classList.contains('more-options') || link.classList.contains('kit-row__btn--dark')) {
      link.href = '../pags/productos.html';
    } else if (link.classList.contains('kit-row__btn--outline')) {
      const kitName = link.closest('.kit-row')?.querySelector('.kit-row__title')?.textContent.trim() || 'Ginger Milk';
      link.href = `mailto:gingermilk_rd@gmail.com?subject=${encodeURIComponent(`Consulta sobre el kit ${kitName}`)}`;
      link.textContent = 'Consultar kit';
    } else if (normalizedLabel === 'contáctanos') {
      link.href = 'mailto:gingermilk_rd@gmail.com';
    } else if (normalizedLabel.startsWith('política') || normalizedLabel.startsWith('términos')) {
      link.href = `mailto:gingermilk_rd@gmail.com?subject=${encodeURIComponent(`Consulta: ${label}`)}`;
    }
  });

  const footerGrid = document.querySelector('.footer-grid');
  if (footerGrid && !footerGrid.querySelector('.footer-contact')) {
    footerGrid.querySelectorAll('.footer-link').forEach(link => {
      if (link.textContent.trim().toLowerCase() === 'contáctanos' && link.getAttribute('href') === '#') link.remove();
    });

    const contactColumn = document.createElement('div');
    contactColumn.className = 'footer-col footer-contact';
    contactColumn.innerHTML = `
      <h2 class="footer-col-title">Contáctanos</h2>
      <a class="footer-link footer-contact-link" href="mailto:gingermilk_rd@gmail.com">
        <svg class="footer-contact-icon gmail-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5 12 13l9-6.5"/><path d="M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>
        <span>gingermilk_rd@gmail.com</span>
      </a>
      <a class="footer-link footer-contact-link" href="https://www.instagram.com/gingermilknaturalcare/" target="_blank" rel="noopener noreferrer">
        <svg class="footer-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" class="ig-dot"/></svg>
        <span>@gingermilknaturalcare</span>
      </a>`;
    footerGrid.appendChild(contactColumn);
  }

    const botonesAgregar = document.querySelectorAll('.btn-carrito');
    const cartCount = document.getElementById('cartCount');
    const cartBadge = document.getElementById('cartBadge'); // ¡Corregido! Falta esta declaración
    const cartTotal = document.getElementById('cartTotal');
    const cartItemsContainer = document.getElementById('cartItems');

    // Inicializar datos guardados de Ginger Milk
    let carrito = JSON.parse(localStorage.getItem('gingerCart')) || [];

    // Guarda los cambios en LocalStorage y renderiza el contenido del panel lateral
    function actualizarCarrito() {
        localStorage.setItem('gingerCart', JSON.stringify(carrito));
        
        let totalItems = 0;
        let precioTotal = 0;
        
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = '';

            if (carrito.length === 0) {
                cartItemsContainer.innerHTML = '<p class="cart-vacio">Tu carrito está vacío.</p>';
            } else {
                carrito.forEach((producto, index) => {
                    totalItems += producto.cantidad;
                    precioTotal += producto.precio * producto.cantidad;

                    // Inyección dinámica de las imágenes obtenidas desde tus tarjetas HTML
                    const itemHTML = `
                        <div class="cart-item" style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px; border-bottom: 1px solid #f1f1f1; padding-bottom: 15px;">
                            <div class="cart-item-img-wrap" style="width: 60px; height: 60px; flex-shrink: 0; border-radius: 4px; overflow: hidden; background-color: #f9f9f9;">
                                <!-- CORRECCIÓN: la imagen del carrito no compite con el contenido principal. -->
                                <img src="${producto.imagen}" alt="${producto.nombre}" width="60" height="60" style="width: 100%; height: 100%; object-fit: cover;" decoding="async" loading="lazy">
                            </div>
                            <div style="flex: 1;">
                                <p class="cart-item-nombre" style="margin: 0; font-size: 13px; font-weight: 500; line-height: 1.3; color: #4A3828;">${producto.nombre}</p>
                                <p style="margin: 5px 0 0 0; font-size: 13px; color: #777;">
                                    RD$${producto.precio.toLocaleString()} x ${producto.cantidad}
                                </p>
                            </div>
                            <button class="btn-eliminar" data-index="${index}" aria-label="Eliminar ${producto.nombre} del carrito" style="background: none; border: none; color: #999; cursor: pointer; font-size: 16px; padding: 5px;">✕</button>
                        </div>
                    `;
                    cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
                });
            }
        }

        // Actualizar marcadores e insignias numéricas de forma segura
        if (cartCount) cartCount.textContent = totalItems;
        if (cartBadge) cartBadge.textContent = totalItems;
        if (cartTotal) cartTotal.textContent = `RD$${precioTotal.toLocaleString()}`;

        // Añadir manejadores de eventos para los botones de remover artículo
        const botonesEliminar = document.querySelectorAll('.btn-eliminar');
        botonesEliminar.forEach(btn => {
            btn.addEventListener('click', eliminarDelCarrito);
        });
        
        // Sincronizar la página principal del carrito si está abierta
        if (typeof cargarCarritoPage === 'function') {
            cargarCarritoPage();
        }
    }

    // Delegación de eventos para capturar TODOS los botones de "Agregar al carrito" en cualquier página
    document.body.addEventListener('click', (e) => {
        let nombre, precio, imagen, cantidad = 1;
        let agregado = false;

        // Caso 1: Botones en la cuadrícula de productos (.btn-carrito)
        if (e.target.classList.contains('btn-carrito')) {
            const tarjeta = e.target.closest('.producto-card');
            if (tarjeta) {
                nombre = tarjeta.querySelector('.producto-nombre').textContent.trim();
                precio = parseFloat(tarjeta.getAttribute('data-precio'));
                imagen = tarjeta.querySelector('.producto-img--principal').getAttribute('src');
                agregado = true;
            }
        }
        // Caso 2: Botón principal en la página de detalles del producto (.btn-secondary)
        else if (e.target.classList.contains('btn-secondary') && e.target.textContent.trim().toLowerCase() === 'agregar al carrito') {
            const titleEl = document.querySelector('.product-title');
            if (titleEl) {
                nombre = titleEl.textContent.trim();
                const precioTexto = document.querySelector('.product-price').textContent.trim();
                precio = parseFloat(precioTexto.replace(/[^0-9.]/g, ''));
                const imagenElement = document.querySelector('.collage-img-principal img') || document.querySelector('.product-img-wrap img');
                imagen = imagenElement ? imagenElement.getAttribute('src') : '../img/logo2.webp';
                const cantidadInput = document.getElementById('quantity');
                cantidad = cantidadInput ? parseInt(cantidadInput.value) : 1;
                agregado = true;
            }
        }
        // Caso 3: Botones del carrusel "Comprar en conjunto" (.shop-item-add)
        else if (e.target.classList.contains('shop-item-add')) {
            const tarjeta = e.target.closest('.shop-item-card');
            if (tarjeta) {
                nombre = tarjeta.querySelector('h4').textContent.trim();
                const precioTexto = tarjeta.querySelector('.shop-item-price').textContent.trim();
                precio = parseFloat(precioTexto.replace(/[^0-9.]/g, ''));
                imagen = tarjeta.querySelector('img').getAttribute('src');
                agregado = true;
            }
        }
        // Caso 4: Botón del Timeline en index.html (.timeline-card-btn)
        else if (e.target.classList.contains('timeline-card-btn')) {
            const tarjeta = e.target.closest('.timeline-card');
            if (tarjeta) {
                nombre = tarjeta.querySelector('.timeline-card-name').textContent.trim();
                const precioTexto = tarjeta.querySelector('.timeline-card-price').textContent.trim();
                precio = parseFloat(precioTexto.replace(/[^0-9.]/g, ''));
                imagen = tarjeta.querySelector('img').getAttribute('src');
                agregado = true;
            }
        }

        // Si se capturó un producto válido, lo agregamos al carrito
        if (agregado) {
            e.preventDefault();
            const productoExistente = carrito.find(item => item.nombre === nombre);

            if (productoExistente) {
                productoExistente.cantidad += cantidad;
            } else {
                carrito.push({ nombre, precio, imagen, cantidad });
            }

            actualizarCarrito();
            if (typeof abrirCarrito === 'function') abrirCarrito();
        }
    });

    function eliminarDelCarrito(e) {
        const index = e.target.getAttribute('data-index');
        carrito.splice(index, 1);
        actualizarCarrito();
    }

    // Renderizado inicial por si ya había cosas guardadas en el LocalStorage
    actualizarCarrito();


    // ========================================================
    // ── 6. LÓGICA DE FILTRADO Y ORDENACIÓN POR PRECIO ──
    // ========================================================
    const productosGrid = document.getElementById('productosGrid');
    const filtroBtns = document.querySelectorAll('.filtro-btn');
    const productosCount = document.getElementById('productosCount');
    const selectorOrden = document.getElementById('ordenarPrecio'); // Asegúrate de tener este <select> en tu HTML si usas ordenación

    if (productosGrid && filtroBtns.length > 0) {
        // Almacenar el orden nativo original de las tarjetas HTML
        const tarjetasOriginales = Array.from(productosGrid.querySelectorAll('.producto-card'));
        
        // Función para actualizar el contador de productos visibles
        function actualizarContador() {
            if (productosCount) {
                const visibles = productosGrid.querySelectorAll('.producto-card:not([style*="display: none"])').length;
                productosCount.textContent = `${visibles} producto${visibles !== 1 ? 's' : ''}`;
            }
        }

        // Lógica de Filtrado por Categorías
        filtroBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Cambiar clase activa en los botones
                filtroBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const categoria = btn.getAttribute('data-filtro');

                tarjetasOriginales.forEach(tarjeta => {
                    const categoriaTarjeta = tarjeta.getAttribute('data-categoria');
                    
                    if (categoria === 'todos' || categoriaTarjeta === categoria) {
                        tarjeta.style.display = ''; // Muestra el producto
                    } else {
                        tarjeta.style.display = 'none'; // Oculta el producto
                    }
                });

                actualizarContador();
            });
        });

        // Lógica de Ordenación por Precio (Opcional - por si tienes un select de orden)
        if (selectorOrden) {
            selectorOrden.addEventListener('change', () => {
                const metodo = selectorOrden.value; // 'barato', 'caro' o 'defecto'
                let tarjetasOrdenadas = [...tarjetasOriginales];

                if (metodo === 'barato') {
                    tarjetasOrdenadas.sort((a, b) => parseFloat(a.getAttribute('data-precio')) - parseFloat(b.getAttribute('data-precio')));
                } else if (metodo === 'caro') {
                    tarjetasOrdenadas.sort((a, b) => parseFloat(b.getAttribute('data-precio')) - parseFloat(a.getAttribute('data-precio')));
                }

                // Reordenar físicamente en el DOM
                tarjetasOrdenadas.forEach(tarjeta => productosGrid.appendChild(tarjeta));
            });
        }

        // Ejecutar contador inicial
        actualizarContador();
    }
});