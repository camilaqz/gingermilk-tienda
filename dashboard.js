const storedUser = JSON.parse(localStorage.getItem('usuarioLogueado') || 'null');
let activeUser = storedUser && window.dashboardAccount
    ? {
        ...storedUser,
        username: window.dashboardAccount.nombre,
        email: window.dashboardAccount.correo || ''
    }
    : null;
const isAdminPage = document.title.includes('Panel Administrativo');
const isClientPage = document.title.includes('Portal de Clientes');

async function logoutUser() {
    try {
        if (activeUser && activeUser.token) {
            const response = await fetch('/api/logout', {
                method: 'POST',
                headers: { Authorization: `Bearer ${activeUser.token}` }
            });
            if (!response.ok && response.status !== 401) {
                throw new Error(`El servidor no pudo cerrar la sesión (${response.status}).`);
            }
        }
    } catch (error) {
        console.error('No se pudo notificar el cierre de sesión:', error);
        window.alert('No se pudo cerrar la sesión. Comprueba la conexión e inténtalo de nuevo.');
        return;
    }
    localStorage.removeItem('usuarioLogueado');
    localStorage.removeItem('gm_active_user');
    window.location.href = '/index.html';
}

if (activeUser) {
    if (isAdminPage) {
        const wTitle = document.getElementById('welcomeAdminName');
        const aAcc = document.getElementById('activeAdminAccount');
        if (wTitle) wTitle.textContent = `Bienvenido/a ${activeUser.username}`;
        if (aAcc) aAcc.textContent = activeUser.username;
    }
    if (isClientPage) {
        const cTitle = document.getElementById('welcomeClientTitle');
        const tClient = document.getElementById('topClientName');
        const pName = document.getElementById('profileName');
        const pEmail = document.getElementById('profileEmail');
        if (cTitle) cTitle.textContent = `Bienvenida, ${activeUser.username}`;
        if (tClient) tClient.textContent = activeUser.username;
        if (pName) pName.textContent = activeUser.username;
        if (pEmail) pEmail.textContent = activeUser.email;
    }
}

function switchView(viewId) {
    document.querySelectorAll('.view-section').forEach(section => section.classList.remove('active-view'));
    const targetView = document.getElementById(viewId);
    if (targetView) targetView.classList.add('active-view');
    document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === viewId));
    if (window.innerWidth <= 768) toggleSidebar(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.nav-item').forEach(link => link.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(link.dataset.view);
}));
document.querySelectorAll('[data-view-link]').forEach(link => link.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(link.dataset.viewLink);
}));

const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebarOverlay');
function toggleSidebar(open) {
    if (sidebar) sidebar.classList.toggle('open', open);
    if (overlay) overlay.classList.toggle('open', open);
}
const openBtn = document.getElementById('openSidebar');
const closeBtn = document.getElementById('closeSidebar');
if (openBtn) openBtn.addEventListener('click', () => toggleSidebar(true));
if (closeBtn) closeBtn.addEventListener('click', () => toggleSidebar(false));
if (overlay) overlay.addEventListener('click', () => toggleSidebar(false));

const slides = document.querySelectorAll('.carousel-slide');
let currentSlide = 0;
function showSlide(index) { slides.forEach((s, i) => s.classList.toggle('active', i === index)); }
const nextSlideBtn = document.getElementById('nextSlide');
const prevSlideBtn = document.getElementById('prevSlide');
if (nextSlideBtn && slides.length > 1) {
    nextSlideBtn.addEventListener('click', () => { currentSlide = (currentSlide + 1) % slides.length; showSlide(currentSlide); });
}
if (prevSlideBtn && slides.length > 1) {
    prevSlideBtn.addEventListener('click', () => { currentSlide = (currentSlide - 1 + slides.length) % slides.length; showSlide(currentSlide); });
}

let products = JSON.parse(localStorage.getItem('gm_products') || 'null') || [
    { id: 1, code: 'GM-001', name: 'Leave-in Hidratante', category: 'Hidratación', price: 850, stock: 64, img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=500&q=80' },
    { id: 2, code: 'GM-002', name: 'Mascarilla Nutritiva', category: 'Tratamiento', price: 1200, stock: 42, img: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=500&q=80' },
    { id: 3, code: 'GM-003', name: 'Agua Lamelar Brillo', category: 'Tratamiento', price: 950, stock: 51, img: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=500&q=80' },
    { id: 4, code: 'GM-004', name: 'Suero Capilar Reparador', category: 'Aceites', price: 780, stock: 8, img: 'https://images.unsplash.com/photo-1615397349754-cfa2066a298e?auto=format&fit=crop&w=500&q=80' }
];

let orders = JSON.parse(localStorage.getItem('gm_orders') || 'null') || [
    { id: 'GM-1041', client: 'María Pérez', items: 'Leave-in Hidratante (x2)', total: 1700, status: 'Pendiente' },
    { id: 'GM-1042', client: 'Laura Gómez', items: 'Mascarilla Nutritiva (x1), Agua Lamelar Brillo (x1)', total: 2150, status: 'En proceso' }
];
let users = JSON.parse(localStorage.getItem('gm_accounts') || '[]');
let cart = JSON.parse(localStorage.getItem('gm_cart') || '[]');

async function apiRequest(endpoint, method = 'GET', bodyData = null) {
    try {
        const options = { method, headers: { 'Content-Type': 'application/json' } };
        if (bodyData) options.body = JSON.stringify(bodyData);
        const response = await fetch(`api/${endpoint}`, options);
        if (!response.ok) throw new Error('API no disponible');
        const data = await response.json();
        if (data && data.error) throw new Error(data.error);
        return data;
    } catch (e) {
        return null;
    }
}

async function syncFromAPIs() {
    const summary = await apiRequest('dashboard_resumen.php');
    const badge = document.getElementById('dbConnectionBadge');
    const bannerStatus = document.getElementById('dbBannerStatus');

    if (summary) {
        if (summary.mode === 'sqlserver') {
            if (badge) { badge.className = 'badge-warning'; badge.textContent = 'SQL Server Conectado (PDO SQLSRV)'; }
            if (bannerStatus) bannerStatus.textContent = 'SQL Server · Conectado y sincronizado vía API';
        } else {
            if (badge) { badge.className = 'badge-warning'; badge.textContent = 'API Activa · Respaldo Local'; }
            if (bannerStatus) bannerStatus.textContent = 'API PHP Lista · Respaldo local activo';
        }
    }

    const remoteProducts = await apiRequest('inventario.php');
    if (Array.isArray(remoteProducts) && remoteProducts.length > 0) {
        products = remoteProducts.map(p => ({
            ...p,
            img: p.img || 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=500&q=80'
        }));
        localStorage.setItem('gm_products', JSON.stringify(products));
        if (isAdminPage) renderInventory();
        if (isClientPage) renderClientCatalog();
    }

    const remoteOrders = await apiRequest('pedidos.php');
    if (Array.isArray(remoteOrders) && remoteOrders.length > 0) {
        orders = remoteOrders;
        localStorage.setItem('gm_orders', JSON.stringify(orders));
        if (isAdminPage) renderOrders();
        if (isClientPage) renderClientOrders();
    }

    const remoteUsers = await apiRequest('usuarios.php');
    if (Array.isArray(remoteUsers) && remoteUsers.length > 0) {
        users = remoteUsers;
        localStorage.setItem('gm_accounts', JSON.stringify(users));
        if (isAdminPage) renderUsers();
    }
}

function updateCartUI() {
    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    const badge = document.getElementById('cartCountBadge');
    if (badge) badge.textContent = totalQty;
    const cSummary = document.getElementById('clientCartSummary');
    if (cSummary) cSummary.textContent = `${totalQty} producto(s)`;
    localStorage.setItem('gm_cart', JSON.stringify(cart));
}

function addToCart(productId) {
    const prod = products.find(p => p.id == productId);
    if (!prod) return;
    const existing = cart.find(item => item.id == productId);
    if (existing) existing.qty += 1;
    else cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
    updateCartUI();
    alert(`"${prod.name}" se agregó al carrito.`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id != productId);
    updateCartUI();
    renderCartModal();
}

function openCartModal() {
    renderCartModal();
    document.getElementById('cartModal').classList.add('open');
}

function renderCartModal() {
    const container = document.getElementById('cartItemsContainer');
    const totalEl = document.getElementById('cartTotalAmount');
    if (!container) return;
    if (cart.length === 0) {
        container.innerHTML = '<p class="sub-label" style="padding:12px 0;">Tu carrito está vacío.</p>';
        totalEl.textContent = 'RD$ 0';
        return;
    }
    let total = 0;
    container.innerHTML = '';
    cart.forEach(item => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        container.innerHTML += `
            <div class="cart-item-row">
                <div>
                    <strong>${item.name}</strong><br>
                    <span class="sub-label">Cant: ${item.qty} × RD$ ${item.price.toLocaleString()}</span>
                </div>
                <div>
                    <strong>RD$ ${subtotal.toLocaleString()}</strong>
                    <button class="action-btn btn-delete" aria-label="Eliminar ${item.name} del carrito" onclick="removeFromCart(${item.id})" style="margin-left:8px;"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>
                </div>
            </div>
        `;
    });
    totalEl.textContent = `RD$ ${total.toLocaleString()}`;
}

async function checkoutCart() {
    if (cart.length === 0) {
        alert('Agrega al menos un producto al carrito.');
        return;
    }
    const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const itemsText = cart.map(i => `${i.name} (x${i.qty})`).join(', ');
    const newOrder = {
        id: 'GM-' + Math.floor(1050 + Math.random() * 900),
        client: activeUser ? activeUser.username : 'Cliente',
        items: itemsText,
        total,
        status: 'Pendiente'
    };

    await apiRequest('pedidos.php', 'POST', newOrder);
    orders.unshift(newOrder);
    localStorage.setItem('gm_orders', JSON.stringify(orders));

    cart = [];
    updateCartUI();
    closeModal('cartModal');
    alert(`¡Pedido ${newOrder.id} registrado con éxito por RD$ ${total.toLocaleString()}!`);

    if (isAdminPage) renderOrders();
    if (isClientPage) renderClientOrders();
}

function renderOrders(filter = 'Todos') {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const filtered = orders.filter(o => filter === 'Todos' || o.status === filter);
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="sub-label">No hay pedidos registrados todavía.</td></tr>';
        return;
    }
    filtered.forEach(order => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${order.id}</strong></td>
                <td>${order.client}</td>
                <td>${order.items}</td>
                <td>RD$ ${Number(order.total).toLocaleString()}</td>
                <td>
                    <select class="form-control-sm" onchange="updateOrderStatus('${order.id}', this.value)">
                        <option ${order.status === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                        <option ${order.status === 'En proceso' ? 'selected' : ''}>En proceso</option>
                        <option ${order.status === 'En camino' ? 'selected' : ''}>En camino</option>
                        <option ${order.status === 'Entregado' ? 'selected' : ''}>Entregado</option>
                    </select>
                </td>
                <td>
                    <button class="btn-pill" onclick="openDetailModal('Pedido ${order.id}', 'Cliente: ${order.client}<br>Productos: ${order.items}<br>Total: RD$ ${order.total}')">Detalle</button>
                </td>
            </tr>
        `;
    });
}

async function updateOrderStatus(id, newStatus) {
    const order = orders.find(o => o.id == id);
    if (order) order.status = newStatus;
    localStorage.setItem('gm_orders', JSON.stringify(orders));
    await apiRequest('pedidos.php', 'PUT', { id, status: newStatus });
}

const filterOrderEl = document.getElementById('filterOrderStatus');
if (filterOrderEl) filterOrderEl.addEventListener('change', (e) => renderOrders(e.target.value));

function renderInventory() {
    const tbody = document.getElementById('inventoryTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    products.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.code || 'GM-00' + p.id}</td>
                <td><strong>${p.name}</strong></td>
                <td>${p.category}</td>
                <td>RD$ ${Number(p.price).toLocaleString()}</td>
                <td>${p.stock} unds</td>
                <td>
                    <button class="action-btn btn-edit" onclick="addToCart(${p.id})" title="Añadir al Carrito"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i></button>
                    <button class="action-btn btn-edit" onclick="editProduct(${p.id})" title="Actualizar"><i class="fa-solid fa-pen" aria-hidden="true"></i></button>
                    <button class="action-btn btn-delete" onclick="deleteProduct(${p.id})" title="Eliminar"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>
                </td>
            </tr>
        `;
    });
}

function openProductModal() {
    document.getElementById('productForm').reset();
    document.getElementById('prodId').value = '';
    document.getElementById('productModalTitle').textContent = 'Crear Nuevo Producto';
    document.getElementById('productModal').classList.add('open');
}

function editProduct(id) {
    const p = products.find(item => item.id == id);
    if (!p) return;
    document.getElementById('prodId').value = p.id;
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodCategory').value = p.category;
    document.getElementById('prodPrice').value = p.price;
    document.getElementById('prodStock').value = p.stock;
    document.getElementById('productModalTitle').textContent = 'Actualizar Producto';
    document.getElementById('productModal').classList.add('open');
}

async function deleteProduct(id) {
    if (confirm('¿Eliminar este producto?')) {
        await apiRequest(`inventario.php?id=${id}`, 'DELETE');
        products = products.filter(p => p.id != id);
        localStorage.setItem('gm_products', JSON.stringify(products));
        renderInventory();
    }
}

const prodForm = document.getElementById('productForm');
if (prodForm) {
    prodForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('prodId').value;
        const payload = {
            id: id ? Number(id) : null,
            name: document.getElementById('prodName').value,
            category: document.getElementById('prodCategory').value,
            price: Number(document.getElementById('prodPrice').value),
            stock: Number(document.getElementById('prodStock').value),
            img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=500&q=80'
        };

        if (id) {
            await apiRequest('inventario.php', 'PUT', payload);
            const idx = products.findIndex(p => p.id == id);
            products[idx] = { ...products[idx], ...payload };
        } else {
            const res = await apiRequest('inventario.php', 'POST', payload);
            const newId = (res && res.id) ? res.id : (products.length ? Math.max(...products.map(p => p.id)) + 1 : 1);
            products.push({ ...payload, id: newId, code: `GM-00${newId}` });
        }
        localStorage.setItem('gm_products', JSON.stringify(products));
        closeModal('productModal');
        renderInventory();
    });
}

function renderUsers() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="sub-label">No hay cuentas registradas. Usa "Agregar Cuenta" para crear una.</td></tr>';
        return;
    }
    users.forEach((u, index) => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${u.username}</strong></td>
                <td>${u.email}</td>
                <td>${u.role === 'admin' ? 'Administrador' : (u.role === 'cliente' ? 'Cliente' : u.role)}</td>
                <td>${u.permissions || 'Acceso estándar'}</td>
                <td>
                    <button class="action-btn btn-edit" onclick="editUser(${index})" title="Editar"><i class="fa-solid fa-pen" aria-hidden="true"></i></button>
                    <button class="action-btn btn-delete" onclick="deleteUser(${index})" title="Eliminar"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>
                </td>
            </tr>
        `;
    });
}

function openUserModal() {
    const form = document.getElementById('userForm');
    if (!form) return;
    form.reset();
    document.getElementById('userId').value = '';
    document.getElementById('userModalTitle').textContent = 'Agregar Nueva Cuenta';
    document.getElementById('userModal').classList.add('open');
}

function editUser(index) {
    const u = users[index];
    if (!u) return;
    document.getElementById('userId').value = index;
    document.getElementById('userName').value = u.username;
    document.getElementById('userEmail').value = u.email;
    document.getElementById('userPass').value = '';
    document.getElementById('userPermissions').value = u.permissions || '';
    document.getElementById('userModalTitle').textContent = 'Actualizar Cuenta';
    document.getElementById('userModal').classList.add('open');
}

async function deleteUser(index) {
    if (confirm('¿Deseas eliminar esta cuenta del sistema?')) {
        const u = users[index];
        if (u && u.id) await apiRequest(`usuarios.php?id=${u.id}`, 'DELETE');
        users.splice(index, 1);
        localStorage.setItem('gm_accounts', JSON.stringify(users));
        renderUsers();
    }
}

const userFormEl = document.getElementById('userForm');
if (userFormEl) {
    userFormEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editIdx = document.getElementById('userId').value;
        const roleSelect = document.getElementById('userRole').value;
        const normalizedRole = roleSelect === 'Cliente' ? 'cliente' : 'admin';
        const emailVal = document.getElementById('userEmail').value.trim().toLowerCase();

        if (!emailVal.endsWith('@gmail.com')) {
            alert('El correo electrónico debe terminar en @gmail.com');
            return;
        }

        const accountData = {
            username: document.getElementById('userName').value.trim(),
            email: emailVal,
            pass: document.getElementById('userPass').value.trim(),
            role: normalizedRole,
            permissions: document.getElementById('userPermissions').value.trim()
        };

        if (editIdx !== '') {
            users[Number(editIdx)] = { ...users[Number(editIdx)], ...accountData };
            await apiRequest('usuarios.php', 'PUT', users[Number(editIdx)]);
        } else {
            const res = await apiRequest('usuarios.php', 'POST', accountData);
            accountData.id = (res && res.id) ? res.id : Date.now();
            users.push(accountData);
        }

        localStorage.setItem('gm_accounts', JSON.stringify(users));
        closeModal('userModal');
        renderUsers();
        alert('¡Cuenta guardada correctamente!');
    });
}

const fallbackReports = [
    { title: 'Reporte de Caja y Ventas del Día', freq: 'Diario', schedule: 'Todos los días a las 9:00 PM', desc: 'Detalle de facturas emitidas y entregas completadas.' },
    { title: 'Reporte de Alertas de Stock Bajo', freq: 'Diario', schedule: 'Todos los días a las 8:00 AM', desc: 'Productos con menos de 10 unidades disponibles.' },
    { title: 'Reporte de Rotación y Logística', freq: 'Semanal', schedule: 'Cada domingo a las 6:00 PM', desc: 'Tiempos de entrega por zona y frecuencia semanal.' },
    { title: 'Balance Financiero y Productos Estrella', freq: 'Mensual', schedule: 'Último día de cada mes', desc: 'Ingresos brutos, costos operativos y margen neto.' },
    { title: 'Informe Ejecutivo de Crecimiento Anual', freq: 'Anual', schedule: 'Cada 31 de diciembre', desc: 'Comparativa interanual de ventas y retención.' }
];

async function renderReports(freq = 'Diario') {
    const container = document.getElementById('reportsContainer');
    if (!container) return;

    const apiReports = await apiRequest(`reportes.php?freq=${encodeURIComponent(freq)}`);
    const list = Array.isArray(apiReports) && apiReports.length > 0
        ? apiReports
        : fallbackReports.filter(r => r.freq === freq);

    container.innerHTML = '';
    list.forEach(rep => {
        container.innerHTML += `
            <div class="report-box">
                <span class="report-freq-tag">Frecuencia: ${rep.freq}</span>
                <h4>${rep.title}</h4>
                <p class="sub-label" style="margin-top:6px;"><strong>Cuándo se realiza:</strong> ${rep.schedule}</p>
                <p class="sub-label">${rep.desc}</p>
            </div>
        `;
    });
}

document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderReports(btn.dataset.freq);
}));

const dbForm = document.getElementById('dbConfigForm');
if (dbForm) {
    dbForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const config = {
            host: document.getElementById('dbHost').value,
            dbname: document.getElementById('dbName').value,
            user: document.getElementById('dbUser').value,
            pass: document.getElementById('dbPass').value
        };
        const res = await apiRequest('test_conexion.php', 'POST', config);
        if (res && res.success) {
            alert('¡Conectado correctamente a SQL Server!');
        } else {
            alert(res && res.message ? res.message : 'Configuración guardada en respaldo local.');
        }
        syncFromAPIs();
    });
}

function renderClientCatalog() {
    const grid = document.getElementById('clientCatalogGrid');
    if (!grid) return;
    grid.innerHTML = '';
    products.forEach(p => {
        grid.innerHTML += `
            <div class="product-shop-card">
                <!-- CORRECCIÓN: las tarjetas del catálogo reservan espacio y cargan imágenes bajo demanda. -->
                <img src="${p.img || 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=500&q=80'}" alt="${p.name}" width="500" height="500" decoding="async" loading="lazy">
                <div class="product-shop-body">
                    <span class="report-freq-tag">${p.category}</span>
                    <h3>${p.name}</h3>
                    <p class="product-price">RD$ ${Number(p.price).toLocaleString()}</p>
                    <button type="button" class="btn-pill full-width" onclick="addToCart(${p.id})"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> Agregar al Carrito</button>
                </div>
            </div>
        `;
    });
}

function renderClientOrders() {
    const tbody = document.getElementById('clientOrdersTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const clientOrders = orders.filter(o => !activeUser || o.client.toLowerCase() === activeUser.username.toLowerCase());
    const countEl = document.getElementById('clientOrdersCount');
    if (countEl) countEl.textContent = clientOrders.length;
    if (clientOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="sub-label">Aún no has realizado pedidos.</td></tr>';
        return;
    }
    clientOrders.forEach(o => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${o.id}</strong></td>
                <td>${o.items}</td>
                <td>RD$ ${Number(o.total).toLocaleString()}</td>
                <td><span class="badge-warning">${o.status}</span></td>
            </tr>
        `;
    });
}

function openDetailModal(title, htmlContent) {
    document.getElementById('detailModalTitle').textContent = title;
    document.getElementById('detailModalBody').innerHTML = `<p style="line-height:1.6;">${htmlContent}</p>`;
    document.getElementById('detailModal').classList.add('open');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('open');
}

updateCartUI();
if (isAdminPage) {
    renderOrders();
    renderInventory();
    renderReports('Diario');
    renderUsers();
}
if (isClientPage) {
    renderClientCatalog();
    renderClientOrders();
}
syncFromAPIs();
