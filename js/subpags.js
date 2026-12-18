// 1. Control de la galería de imágenes
function changeImage(thumbnail) {
    // Cambiar la imagen destacada principal
    const featuredImage = document.getElementById('featured-image');
    featuredImage.src = thumbnail.src;
    featuredImage.removeAttribute('srcset');
    featuredImage.alt = thumbnail.alt;

    // Actualizar clase activa en miniaturas
    document.querySelectorAll('.thumbnail').forEach(thumb => {
        thumb.classList.remove('active');
    });
    thumbnail.classList.add('active');
}

// 2. Selector de cantidad
function updateQuantity(change) {
    const quantityInput = document.getElementById('quantity');
    let currentQuantity = parseInt(quantityInput.value);
    
    currentQuantity += change;
    
    // Evitar que baje de 1
    if (currentQuantity < 1) {
        currentQuantity = 1;
    }
    
    quantityInput.value = currentQuantity;
}

// 3. Manejo de Acordeones (Ingredientes)
function toggleAccordion(header) {
    const item = header.parentElement;
    const content = item.querySelector('.accordion-content');
    const arrow = header.querySelector('span');
    
    // Si ya está abierto, se cierra
    if (content.style.maxHeight && content.style.maxHeight !== "0px") {
        content.style.maxHeight = "0px";
        arrow.textContent = "▼";
    } else {
        // Cierra los otros acordeones primero (Opcional, estilo limpio)
        document.querySelectorAll('.accordion-content').forEach(el => el.style.maxHeight = "0px");
        document.querySelectorAll('.accordion-header span').forEach(el => el.textContent = "▼");
        
        // Abre el seleccionado
        content.style.maxHeight = content.scrollHeight + "px";
        arrow.textContent = "▲";
    }
}

// 4. Seccion dinámica "How to Use" (Pasos interactivos)
function activateStep(stepNumber) {
    const steps = document.querySelectorAll('.step');
    
    steps.forEach((step, index) => {
        if (index === (stepNumber - 1)) {
            step.classList.add('active');
            // Si el paso no tiene descripción en el HTML por defecto, puedes inyectarla o manejar su visibilidad vía CSS
            const desc = step.querySelector('.step-desc');
            if (desc) desc.style.display = 'block';
        } else {
            step.classList.remove('active');
            const desc = step.querySelector('.step-desc');
            if (desc) desc.style.display = 'none';
        }
    });
}

function scrollCarousel(direction) {
  const carousel = document.getElementById("shopCarousel");
  // Calculamos cuánto mover: el ancho de una tarjeta (160px) + el espacio del gap (16px)
  const scrollAmount = 176; 
  
  // Mueve a la derecha (1) o a la izquierda (-1)
  carousel.scrollBy({
    left: scrollAmount * direction,
    behavior: "smooth"
  });
}