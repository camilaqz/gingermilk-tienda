const loginForm = document.getElementById('form-login');
const authMessage = document.getElementById('authMessage');

const mostrarMensajeLogin = (message, isError = true) => {
    if (!authMessage) return;
    authMessage.textContent = message;
    authMessage.hidden = !message;
    authMessage.classList.toggle('is-error', isError);
};

if (new URLSearchParams(window.location.search).get('registro') === 'exitoso') {
    mostrarMensajeLogin('Tu cuenta se creó correctamente. Inicia sesión para continuar.', false);
}

const leerRespuestaLogin = async (response) => {
    const contentType = response.headers.get('content-type') || '';
    const responseText = await response.text();
    const responseDetails = {
        status: response.status,
        url: response.url,
        contentType,
        body: responseText
    };
    const crearErrorFormato = () => {
        const error = new Error('La API no respondió en formato JSON.');
        error.name = 'ApiResponseFormatError';
        return error;
    };

    if (!response.ok) {
        console.warn('La API de inicio de sesión respondió con un estado HTTP de error:', responseDetails);
    }

    if (!contentType.toLowerCase().includes('json')) {
        console.error('La API de inicio de sesión devolvió una respuesta que no es JSON:', responseDetails);
        throw crearErrorFormato();
    }

    try {
        return JSON.parse(responseText);
    } catch {
        console.error('La API de inicio de sesión devolvió JSON inválido:', responseDetails);
        throw crearErrorFormato();
    }
};

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        mostrarMensajeLogin('');
        const submitButton = loginForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;

        const payload = {
            usuario: document.getElementById('correo').value.trim(),
            password: document.getElementById('password').value
        };

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await leerRespuestaLogin(response);

            if (data.success) {
                localStorage.setItem('usuarioLogueado', JSON.stringify(data.usuario));

                const checkoutPendiente = localStorage.getItem('checkoutPendiente') === 'true';
                localStorage.removeItem('checkoutPendiente');
                const destination = data.usuario.role === 'customer'
                    ? checkoutPendiente ? 'finalizarcompra.html' : '../dashboard_cliente.html'
                    : data.usuario.role === 'administrator'
                        ? '../dashboard_admin.html'
                        : 'panel-interno.html';
                window.location.href = destination;
            } else {
                mostrarMensajeLogin(data.error || 'No se pudo iniciar sesión. Revisa tus datos.');
            }
        } catch (error) {
            console.error('Error en la conexión:', error);
            mostrarMensajeLogin(error.name === 'ApiResponseFormatError'
                ? 'El servidor respondió con un formato inesperado. Inténtalo de nuevo más tarde.'
                : 'No se pudo conectar con el servidor. Verifica que la aplicación esté en ejecución.');
        } finally {
            submitButton.disabled = false;
        }
    });
}