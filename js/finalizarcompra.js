document.addEventListener("DOMContentLoaded", () => {
    // 1. Obtener datos reales del carrito de compras desde localStorage
    const carrito = JSON.parse(localStorage.getItem('gingerCart')) || [];

    // 2. Elementos del DOM basados en tu HTML
    const checkoutItemsContenedor = document.getElementById("checkoutItems");
    const checkoutSubtotal = document.getElementById("checkoutSubtotal");
    const checkoutTotal = document.getElementById("checkoutTotal");
    const provinciaSelect = document.getElementById("provincia");
    const envioStatus = document.querySelector(".checkout-envio-calc");

    let precioEnvio = 0;
    let subtotal = 0;

    // 3. Renderizar Productos en el Lado Derecho
    function renderizarResumen() {
        checkoutItemsContenedor.innerHTML = "";
        subtotal = 0;

        carrito.forEach(item => {
            subtotal += item.precio * item.cantidad;

            const itemHTML = `
                <div class="cart-item-dinamico" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <div class="cart-item-izquierda" style="display: flex; gap: 15px; align-items: center;">
                        <div class="cart-item-img-wrapper" style="position: relative;">
                            <!-- CORRECCIÓN: la imagen del producto reserva espacio antes de cargarse. -->
                            <img src="${item.imagen || '../img/logo2.webp'}" alt="${item.nombre}" width="60" height="60" sizes="60px" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 1px solid #eee;" decoding="async" loading="lazy">
                            <div class="cart-item-badge" style="position: absolute; top: -5px; right: -5px; background: rgba(0,0,0,0.6); color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px;">${item.cantidad}</div>
                        </div>
                        <div class="cart-item-detalles">
                            <strong style="font-size: 14px; color: #333;">${item.nombre}</strong>
                            <div style="font-size: 12px; color: #777;">RD$ ${item.precio.toLocaleString('en-US', {minimumFractionDigits: 2})}</div>
                        </div>
                    </div>
                    <div style="font-weight: 500;">RD$ ${(item.precio * item.cantidad).toLocaleString('en-US', {minimumFractionDigits: 2})}</div>
                </div>
            `;
            checkoutItemsContenedor.insertAdjacentHTML("beforeend", itemHTML);
        });

        actualizarTotales();
    }

    // 4. Calcular y Actualizar Totales (Subtotal + Envío)
    function actualizarTotales() {
        const totalFinal = subtotal + precioEnvio;
        
        checkoutSubtotal.innerText = `RD$ ${subtotal.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
        checkoutTotal.innerText = totalFinal.toLocaleString('en-US', {minimumFractionDigits: 2});
    }

    // 5. Escuchar cambios en la Provincia para simular tarifas de envío en RD
    if (provinciaSelect) {
        provinciaSelect.addEventListener("change", (e) => {
            const provinciaSeleccionada = e.target.value;

            if (provinciaSeleccionada === "") {
                precioEnvio = 0;
                envioStatus.innerText = "Ingresa tu dirección";
                envioStatus.style.fontWeight = "normal";
            } else if (provinciaSeleccionada === "Santiago" || provinciaSeleccionada === "Distrito Nacional") {
                precioEnvio = 200.00; // Tarifa local/metropolitana
                envioStatus.innerText = `RD$ ${precioEnvio.toFixed(2)}`;
                envioStatus.style.fontWeight = "bold";
            } else {
                precioEnvio = 350.00; // Tarifa interurbana / pueblos
                envioStatus.innerText = `RD$ ${precioEnvio.toFixed(2)}`;
                envioStatus.style.fontWeight = "bold";
            }
            actualizarTotales();
        });
    }

    // Ejecución inicial
    renderizarResumen();
});

// Confirma el pedido; el pago se coordina contra entrega.
async function confirmarPedido() {
    // Validaciones básicas de campos requeridos
    const correo = document.getElementById("correo").value;
    const nombre = document.getElementById("nombre").value;
    const apellido = document.getElementById("apellido").value;
    const direccion = document.getElementById("direccion").value;
    const telefono = document.getElementById("telefono").value;
    const provincia = document.getElementById("provincia").value;

    const emailInput = document.getElementById('correo');
    if (!correo || !nombre || !apellido || !direccion || !telefono || !provincia || !emailInput.checkValidity()) {
        alert("Por favor, completa todos los campos de contacto y entrega requeridos.");
        return;
    }

    const metodoPago = document.querySelector('input[name="metodo_pago"]:checked');
    if (!metodoPago) {
        alert('Selecciona un método de pago.');
        return;
    }

    // Preparar los datos para el backend
    const carrito = JSON.parse(localStorage.getItem('gingerCart')) || [];
    if (carrito.length === 0) {
        alert("Tu carrito está vacío. Agrega productos antes de pagar.");
        return;
    }

    const usuarioInfo = JSON.parse(localStorage.getItem('usuarioLogueado') || 'null');
    if (!usuarioInfo || !Number.isInteger(Number(usuarioInfo.id)) || !usuarioInfo.token) {
        localStorage.setItem('checkoutPendiente', 'true');
        alert('Inicia sesión o crea una cuenta antes de confirmar el pedido.');
        window.location.href = 'iniciarsesion.html';
        return;
    }
    
    // Extraer el total del texto en pantalla (limpiando "RD$" y comas)
    const totalTexto = document.getElementById("checkoutTotal").innerText;
    const totalPagar = Number(totalTexto.replace(/[^0-9.]/g, ''));

    const payload = {
        id_cliente: usuarioInfo.id,
        productos: carrito, // Esto enviará { nombre, precio, cantidad, imagen }
        total: totalPagar,
        contacto: { correo, nombre, apellido, direccion, telefono, provincia },
        metodo_pago: metodoPago.value
    };

    try {
        const response = await fetch('/api/carrito/comprar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${usuarioInfo.token}`
            },
            body: JSON.stringify(payload)
        });

        const result = await window.leerRespuestaApi(response);

        if (result.success) {
            alert(`¡Gracias, ${nombre}! El pedido se guardó en la base de datos. Nos pondremos en contacto para coordinar el pago contra entrega.`);
            
            // Vaciar el carrito después de la compra exitosa
            localStorage.removeItem('gingerCart');
            if (typeof actualizarCarrito === 'function') actualizarCarrito();
            
            // Redirigir a inicio
            window.location.href = 'index.html';
        } else {
            alert("Hubo un error procesando el pedido: " + result.error);
        }
    } catch (error) {
        console.error("Error conectando con el servidor:", error);
        if (error.name === 'ApiResponseFormatError') return;
        alert("No se pudo contactar al servidor. Abre el sitio desde http://localhost:3000 y verifica la conexión a SQL Server.");
    }
}