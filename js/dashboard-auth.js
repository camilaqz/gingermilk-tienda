document.body.hidden = true;

const dashboardLoginPath = '/pags/iniciarsesion.html';
const sessionStorageKey = 'usuarioLogueado';
const getDashboardPath = (role) => role === 'customer'
    ? '/dashboard_cliente.html'
    : role === 'administrator'
        ? '/dashboard_admin.html'
        : '/pags/panel-interno.html';

(async () => {
    let sessionUser;
    try {
        sessionUser = JSON.parse(localStorage.getItem(sessionStorageKey) || 'null');
    } catch (error) {
        console.error('No se pudo leer la sesión guardada:', error);
    }

    if (!sessionUser || !sessionUser.token) {
        window.location.replace(dashboardLoginPath);
        return;
    }

    try {
        const response = await fetch('/api/cuenta', {
            headers: { Authorization: `Bearer ${sessionUser.token}` }
        });
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.toLowerCase().includes('application/json')) {
            throw new Error('El servidor no respondió en formato JSON al validar la sesión.');
        }
        const data = await response.json();
        if (response.status === 401) {
            localStorage.removeItem(sessionStorageKey);
            window.location.replace(dashboardLoginPath);
            return;
        }
        if (!response.ok || !data.success || !data.cuenta) {
            throw new Error(data.error || 'No se pudo validar la sesión.');
        }

        const isAdminPage = document.title.includes('Panel Administrativo');
        const isClientPage = document.title.includes('Portal de Clientes');
        const role = data.cuenta.role;
        if ((isAdminPage && role !== 'administrator') || (isClientPage && role !== 'customer')) {
            window.location.replace(getDashboardPath(role));
            return;
        }

        window.dashboardAccount = data.cuenta;
        document.body.hidden = false;
        const dashboardScript = document.createElement('script');
        dashboardScript.src = '/dashboard.js';
        dashboardScript.onerror = () => {
            console.error('No se pudo cargar el panel.');
            window.location.replace(dashboardLoginPath);
        };
        document.body.appendChild(dashboardScript);
    } catch (error) {
        console.error('No se pudo validar el acceso al dashboard:', error);
        localStorage.removeItem(sessionStorageKey);
        window.alert('No se pudo validar tu sesión. Inicia sesión nuevamente.');
        window.location.replace(dashboardLoginPath);
    }
})();
