// ── Tabs de cada kit ──
document.querySelectorAll('.kit-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const kit   = btn.dataset.kit;
    const tab   = btn.dataset.tab;
    const color = btn.style.getPropertyValue('--tab-color');

    // Desactivar tabs del mismo kit
    document.querySelectorAll(`.kit-tab[data-kit="${kit}"]`).forEach(b => {
      b.classList.remove('active');
      b.style.background = 'transparent';
      b.style.color = '#1a1a1a';
    });

    // Activar el clickeado
    btn.classList.add('active');
    btn.style.background = color;
    btn.style.color = '#fff';

    // Ocultar todos los paneles del kit y mostrar el correcto
    document.querySelectorAll(`[id^="${kit}-"]`).forEach(p => p.classList.add('hidden'));
    document.getElementById(`${kit}-${tab}`).classList.remove('hidden');

    // Cambiar imagen si el tab tiene data-img
    const newImg = btn.dataset.img;
    if (newImg) {
      const img = document.getElementById(`${kit}-img`);
      if (img) {
        img.removeAttribute('srcset');
        img.src = newImg;
      }
    }
  });
});

// Inicializar estilos de tabs activos al cargar
document.querySelectorAll('.kit-tab.active').forEach(btn => {
  const color = btn.style.getPropertyValue('--tab-color');
  btn.style.background = color;
  btn.style.color = '#fff';
});

// ===== TABS SOBRE NOSOTROS =====
function cambiarTab(evento, idTab) {
  // 1. Ocultar todos los contenidos de las pestañas
  const contenidos = document.querySelectorAll('.tab-contenido');
  contenidos.forEach(contenido => {
    contenido.classList.remove('activo');
  });

  // 2. Quitar la clase 'activo' de todos los botones
  const botones = document.querySelectorAll('.tab-btn');
  botones.forEach(boton => {
    boton.classList.remove('activo');
  });

  // 3. Mostrar la pestaña actual seleccionada
  document.getElementById(idTab).classList.add('activo');

  // 4. Marcar el botón que recibió el clic como activo
  evento.currentTarget.classList.add('activo');
}

//reseñas//

let indiceActual = 0;

function obtenerTarjetasPorVista() {
  if (window.innerWidth <= 480) return 1;
  if (window.innerWidth <= 768) return 2;
  if (window.innerWidth <= 1100) return 3;
  return 4; // Muestra las 4 columnas de tu ejemplo en escritorios
}

function actualizarCarrusel() {
  const track = document.querySelector('.reseñas-track');
  const tarjetas = document.querySelectorAll('.reseña-tarjeta-foto');
  if (!track || tarjetas.length === 0) return;
  const tarjetasPorVista = obtenerTarjetasPorVista();
  
  const maxIndice = tarjetas.length - tarjetasPorVista;
  if (indiceActual > maxIndice) indiceActual = maxIndice;
  if (indiceActual < 0) indiceActual = 0;

  const anchoTarjeta = tarjetas[0].getBoundingClientRect().width;
  const gap = 25; // El mismo gap declarado en el CSS
  
  const desplazamiento = indiceActual * (anchoTarjeta + gap);
  track.style.transform = `translateX(-${desplazamiento}px)`;

  actualizarPuntitos(maxIndice + 1);
}

function moverCarrusel(direccion) {
  indiceActual += direccion;
  actualizarCarrusel();
}

function crearPuntitos() {
  const contenedor = document.getElementById('indicadores-contenedor');
  const tarjetas = document.querySelectorAll('.reseña-tarjeta-foto');
  // CORRECCI?N: el carrusel solo se inicializa en páginas que contienen sus elementos.
  if (!contenedor || tarjetas.length === 0) return;
  const tarjetasPorVista = obtenerTarjetasPorVista();
  const totalPuntitos = tarjetas.length - tarjetasPorVista + 1;

  contenedor.innerHTML = '';
  
  if (totalPuntitos <= 1) return; // Si caben todas no dibuja puntitos
  
  for (let i = 0; i < totalPuntitos; i++) {
    const punto = document.createElement('div');
    punto.classList.add('punto');
    if (i === indiceActual) punto.classList.add('activo');
    punto.addEventListener('click', () => {
      indiceActual = i;
      actualizarCarrusel();
    });
    contenedor.appendChild(punto);
  }
}

function actualizarPuntitos() {
  const puntitos = document.querySelectorAll('.punto');
  puntitos.forEach((punto, index) => {
    if (index === indiceActual) {
      punto.classList.add('activo');
    } else {
      punto.classList.remove('activo');
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  crearPuntitos();
  window.addEventListener('resize', () => {
    crearPuntitos();
    actualizarCarrusel();
  });
});