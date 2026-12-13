// === FUNCIÓN PARA MOSTRAR LOS PRODUCTOS EN EL CARRITO ===
function cargarProductosDelCarrito() {
    // 1. Buscamos el contenedor en el HTML de tu diseño
    const contenedor = document.getElementById('contenedor-productos-carrito');
    
    // Si no estamos en la página del carrito (sino en la tienda), detenemos la función
    if (!contenedor) return;

    // 2. Sacamos los productos guardados en la memoria del navegador
    const productosGuardados = JSON.parse(localStorage.getItem('ginger_carrito')) || [];

    // 3. Si el carrito está vacío, mostramos un mensaje lindo
    if (productosGuardados.length === 0) {
        contenedor.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <p>Tu carrito de Ginger Milk está vacío.</p>
                <a href="../index.html" style="color: #b5838d; font-weight: 600;">Ir a la tienda</a>
            </div>
        `;
        return;
    }

    // 4. Limpiamos el contenedor por si acaso
    contenedor.innerHTML = "";

    // 5. Recorremos los productos y los dibujamos con la estructura de TU diseño
    productosGuardados.forEach(producto => {
        // Calcula el subtotal de este producto
        const subtotal = producto.precio * producto.cantidad;

        // Aquí creas la estructura HTML que combine con tus estilos CSS actuales
        contenedor.innerHTML += `
            <div class="fila-producto-carrito" style="display: flex; justify-content: space-between; padding: 15px; border-bottom: 1px solid #ddd;">
                <div>
                    <h4>${producto.nombre}</h4>
                    <p style="font-size: 14px; color: #666;">Precio: RD$ ${producto.precio.toFixed(2)}</p>
                </div>
                <div style="text-align: right;">
                    <p>Cantidad: <strong>${producto.cantidad}</strong></p>
                    <p>Subtotal: <strong>RD$ ${subtotal.toFixed(2)}</strong></p>
                </div>
            </div>
        `;
    });

    // Opcional: Si tienes un elemento en tu diseño para el Total General, lo actualizas aquí:
    actualizarTotalGeneral(productosGuardados);
}

// Función auxiliar para sumar el total de la factura
function actualizarTotalGeneral(productos) {
    const elementoTotal = document.getElementById('total-carrito');
    if (elementoTotal) {
        const totalFactura = productos.reduce((suma, prod) => suma + (prod.precio * prod.cantidad), 0);
        elementoTotal.textContent = `RD$ ${totalFactura.toFixed(2)}`;
    }
}

// ARRANQUE AUTOMÁTICO: Apenas cargue la página, ejecuta la función para leer la memoria
document.addEventListener('DOMContentLoaded', cargarProductosDelCarrito);