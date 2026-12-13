const accountStorageKey = 'usuarioLogueado';
document.body.hidden = true;
const sessionUser = (() => {
  try {
    return JSON.parse(localStorage.getItem(accountStorageKey) || 'null');
  } catch (error) {
    console.error('No se pudo leer la sesión guardada:', error);
    return null;
  }
})();

const featureDescriptions = {
  'Administrar usuarios y permisos': {
    title: 'Usuarios y permisos',
    description: 'Administración de usuarios internos y de sus permisos de acceso.'
  },
  'Gestionar productos, clientes y pedidos': {
    title: 'Gestión del negocio',
    description: 'Acceso administrativo a la información de productos, clientes y pedidos.'
  },
  'Administrar la base de datos': {
    title: 'Base de datos',
    description: 'Control administrativo total de la base de datos.'
  },
  'Consultar, registrar y actualizar productos': {
    title: 'Productos',
    description: 'Puedes consultar, registrar y actualizar productos. No puedes eliminar registros.'
  },
  'Consultar, registrar y actualizar clientes': {
    title: 'Clientes',
    description: 'Puedes consultar, registrar y actualizar información de clientes. No puedes eliminar registros.'
  },
  'Consultar, registrar y actualizar pedidos': {
    title: 'Pedidos',
    description: 'Puedes consultar, registrar y actualizar pedidos. No puedes eliminar registros.'
  },
  'Consultar pedidos': {
    title: 'Pedidos asignados',
    description: 'Puedes consultar la información necesaria para coordinar los envíos.'
  },
  'Gestionar estados de envíos y entregas': {
    title: 'Envíos y entregas',
    description: 'Puedes gestionar el estado de los envíos y las entregas. No tienes acceso a inventario, facturación ni administración.'
  }
};

const leerRespuestaPanel = async (response) => {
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

const logoutButton = document.getElementById('logoutButton');
logoutButton.addEventListener('click', async () => {
  try {
    if (sessionUser && sessionUser.token) {
      const response = await fetch('/api/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${sessionUser.token}` }
      });
      if (!response.ok && response.status !== 401) throw new Error(`Respuesta ${response.status}`);
    }
  } catch (error) {
    console.error('No se pudo notificar el cierre de sesión al servidor:', error);
    window.alert('No se pudo cerrar la sesión. Comprueba la conexión e inténtalo de nuevo.');
    return;
  }
  localStorage.removeItem(accountStorageKey);
  window.location.href = 'iniciarsesion.html';
});

const renderPanel = async () => {
  if (!sessionUser || !sessionUser.token) {
    window.location.replace('iniciarsesion.html');
    return;
  }

  const errorMessage = document.getElementById('panelError');
  try {
    const response = await fetch('/api/cuenta', {
      headers: { Authorization: `Bearer ${sessionUser.token}` }
    });
    const data = await leerRespuestaPanel(response);
    if (response.status === 401) {
      localStorage.removeItem(accountStorageKey);
      window.location.replace('iniciarsesion.html');
      return;
    }
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'No se pudo validar la sesión.');
    }

    const cuenta = data.cuenta;
    if (cuenta.role === 'customer') {
      window.location.replace('../dashboard_cliente.html');
      return;
    }
    if (!Array.isArray(cuenta.permissions) || !cuenta.permissions.length) {
      throw new Error('El usuario no tiene funciones asignadas.');
    }

    document.getElementById('welcomeTitle').textContent = `Bienvenido/a, ${cuenta.nombre}`;
    document.getElementById('welcomeDescription').textContent = `Este panel está configurado para el rol ${cuenta.roleLabel}.`;
    document.getElementById('accountName').textContent = cuenta.nombre;
    document.getElementById('accountRole').textContent = cuenta.roleLabel;

    const featureGrid = document.getElementById('featureGrid');
    cuenta.permissions.forEach(permission => {
      const feature = featureDescriptions[permission];
      if (!feature) return;
      const card = document.createElement('article');
      card.className = 'feature-card';
      const title = document.createElement('h3');
      const description = document.createElement('p');
      title.textContent = feature.title;
      description.textContent = feature.description;
      card.append(title, description);
      featureGrid.appendChild(card);
    });

    if (!featureGrid.childElementCount) {
      throw new Error('No hay funciones disponibles para este rol.');
    }

    document.getElementById('permissionsNote').textContent =
      cuenta.role === 'courier'
        ? 'El acceso se limita a pedidos, envíos y entregas.'
        : cuenta.role === 'employee'
          ? 'No se permite eliminar registros, crear usuarios ni modificar la estructura de la base de datos.'
          : 'El administrador cuenta con acceso total a las funciones del sistema.';
    document.body.hidden = false;
  } catch (error) {
    console.error('No se pudo cargar el panel interno:', error);
    errorMessage.textContent = error.name === 'ApiResponseFormatError' ? '' : error.message || 'No se pudo cargar el panel interno.';
    document.body.hidden = false;
  }
};

renderPanel();
