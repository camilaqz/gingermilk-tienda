const registerForm = document.getElementById('register-form');
const registerMessage = document.getElementById('registerMessage');

const mostrarMensajeRegistro = (message, isError = true) => {
    if (!registerMessage) return;
    registerMessage.textContent = message;
    registerMessage.hidden = !message;
    registerMessage.classList.toggle('is-error', isError);
};

const leerRespuestaRegistro = async (response) => {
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

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Evita que la página se recargue bruscamente
        mostrarMensajeRegistro('');
        const submitButton = registerForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;

        // Recolectamos los datos usando los IDs exactos de tu HTML
        const payload = {
            nombre: document.getElementById('nombre').value,
            apellido: document.getElementById('apellido').value,
            cedula: document.getElementById('cedula').value,
            correo: document.getElementById('correo').value,
            contrasena: document.getElementById('contrasena').value, // <-- Aquí estaba el problema principal
            telefono: document.getElementById('telefono').value,
            direccion: document.getElementById('direccion').value,
            id_municipio: document.getElementById('id_municipio').value
        };

        try {
            const response = await fetch('/api/registro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await leerRespuestaRegistro(response);

            if (data.success) {
                registerForm.reset();
                window.location.href = 'iniciarsesion.html?registro=exitoso';
            } else {
                mostrarMensajeRegistro(data.error || 'No se pudo completar el registro.');
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            mostrarMensajeRegistro(error.name === 'ApiResponseFormatError'
                ? 'El servidor respondió con un formato inesperado. Inténtalo de nuevo más tarde.'
                : 'No se pudo conectar con el servidor. Verifica que la aplicación esté en ejecución.');
        } finally {
            submitButton.disabled = false;
        }
    });
}