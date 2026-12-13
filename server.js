const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Pega aquí TU connection string de Supabase (con tu contraseña real)
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:KpCr1319pf2026@db.upkfixfnuvrcoobhkubu.supabase.co:5432/postgres';

// ✅ Desarmamos la URL y FORZAMOS IPv4 (family: 4) para evitar ENETUNREACH en Render
let poolConfig;
try {
    const url = new URL(DATABASE_URL);
    poolConfig = {
        host: url.hostname,
        port: parseInt(url.port) || 5432,
        user: url.username,
        password: decodeURIComponent(url.password),
        database: url.pathname.slice(1),
        ssl: { rejectUnauthorized: false },
        family: 4,                    // ← ESTO fuerza IPv4 y arregla el error
        connectionTimeoutMillis: 15000,
        idleTimeoutMillis: 30000,
        max: 10
    };
} catch (e) {
    console.error('❌ DATABASE_URL inválida:', e.message);
    poolConfig = { connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false }, family: 4 };
}

const pool = new Pool(poolConfig);

// ── Archivos estáticos del frontend ──
app.use('/pags', express.static(path.join(__dirname, 'pags')));
app.use('/subpags', express.static(path.join(__dirname, 'subpags')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use('/videos', express.static(path.join(__dirname, 'videos')));

// ── Página raíz ──
app.get(['/', '/index.html'], (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// ===================================================
// HEALTH CHECK
// ===================================================
app.get('/api/health', async (_req, res) => {
    try {
        await pool.query('SELECT 1 AS conectado');
        res.json({ success: true, database: 'GingerMilk_Supabase' });
    } catch (error) {
        res.status(503).json({ success: false, error: 'Error de conexión a la base de datos.' });
    }
});

const authSecret = process.env.AUTH_SECRET || crypto.randomBytes(32);
const revokedSessions = new Map();
const sessionCookieName = 'gingermilk_session';

const staffAccounts = {
    gingermilk_admin: {
        role: 'administrator',
        label: 'Administrador',
        permissions: [
            'Administrar usuarios y permisos',
            'Gestionar productos, clientes y pedidos',
            'Administrar la base de datos'
        ]
    },
    gingermilk_empleado: {
        role: 'employee',
        label: 'Empleado',
        permissions: [
            'Consultar, registrar y actualizar productos',
            'Consultar, registrar y actualizar clientes',
            'Consultar, registrar y actualizar pedidos'
        ]
    },
    fixocargo_operador: {
        role: 'courier',
        label: 'Operador de Fixocargo',
        permissions: [
            'Consultar pedidos',
            'Gestionar estados de envíos y entregas'
        ]
    }
};

const staffEmailMap = {
    gingermilk_admin: 'admin@gingermilk.com',
    gingermilk_empleado: 'empleado@gingermilk.com',
    fixocargo_operador: 'operador@fixocargo.com'
};

const getSessionFromRequest = (req) => {
    const bearerToken = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const cookieToken = (req.headers.cookie || '')
        .split(';')
        .map(cookie => cookie.trim())
        .find(cookie => cookie.startsWith(`${sessionCookieName}=`))
        ?.slice(sessionCookieName.length + 1);
    return readSessionToken(bearerToken) || readSessionToken(cookieToken || '');
};

const setSessionCookie = (res, token) => {
    res.cookie(sessionCookieName, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 8 * 60 * 60 * 1000,
        path: '/'
    });
};

const redirectToDashboardForRole = (role) => role === 'customer'
    ? '/dashboard_cliente.html'
    : role === 'administrator'
        ? '/dashboard_admin.html'
        : '/pags/panel-interno.html';

const sendProtectedDashboard = (requiredRole, fileName) => (req, res) => {
    const session = getSessionFromRequest(req);
    if (!session) return res.redirect('/pags/iniciarsesion.html');
    if (session.role !== requiredRole) return res.redirect(redirectToDashboardForRole(session.role));

    res.set('Cache-Control', 'no-store');
    return res.sendFile(path.join(__dirname, fileName));
};

app.get('/dashboard_admin.html', sendProtectedDashboard('administrator', 'dashboard_admin.html'));
app.get('/dashboard_cliente.html', sendProtectedDashboard('customer', 'dashboard_cliente.html'));
app.get('/dashboard.css', (_req, res) => res.sendFile(path.join(__dirname, 'dashboard.css')));
app.get('/dashboard.js', (_req, res) => res.sendFile(path.join(__dirname, 'dashboard.js')));

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
        if (error) return reject(error);
        resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
});

const verifyPassword = async (password, storedHash) => {
    if (!storedHash || !storedHash.includes(':')) return false;
    const [salt, expectedHex] = storedHash.split(':');
    const actual = Buffer.from(await hashPassword(password, salt).then(value => value.split(':')[1]), 'hex');
    const expected = Buffer.from(expectedHex, 'hex');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
};

const createSessionToken = (identity) => {
    const payload = Buffer.from(JSON.stringify({
        ...identity,
        jti: crypto.randomBytes(16).toString('hex'),
        exp: Date.now() + 8 * 60 * 60 * 1000
    })).toString('base64url');
    const signature = crypto.createHmac('sha256', authSecret).update(payload).digest('base64url');
    return `${payload}.${signature}`;
};

const readSessionToken = (token) => {
    try {
        const [payload, signature] = token.split('.');
        if (!payload || !signature) return null;
        const expected = crypto.createHmac('sha256', authSecret).update(payload).digest('base64url');
        const actualBuffer = Buffer.from(signature);
        const expectedBuffer = Buffer.from(expected);
        if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) return null;
        const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (!session.exp || session.exp <= Date.now() || !session.jti) return null;
        const revokedUntil = revokedSessions.get(session.jti);
        if (revokedUntil && revokedUntil > Date.now()) return null;
        if (revokedUntil) revokedSessions.delete(session.jti);
        return session;
    } catch {
        return null;
    }
};

const authenticateStaff = async (username, password) => {
    const key = username.toLowerCase();
    const account = staffAccounts[key];
    if (!account) return null;

    const email = staffEmailMap[key];
    if (!email) return null;

    const result = await pool.query(
        'SELECT ID_Empleado, Nombre, Correo FROM Empleados WHERE LOWER(Correo) = $1 AND Activo = TRUE',
        [email]
    );

    if (result.rows.length === 0) return null;

    const empleado = result.rows[0];
    return {
        role: account.role,
        roleLabel: account.label,
        permissions: account.permissions,
        username: key,
        nombre: empleado.nombre
    };
};

const publicError = (error) => {
    console.error("❌ ERROR REAL EN SUPABASE:", error);
    return 'Error interno del servidor. Revisa los logs.';
};

// ===================================================
// ENDPOINT 1: REGISTRO DE NUEVOS CLIENTES
// ===================================================
app.post('/api/registro', async (req, res) => {
    const { nombre, apellido, cedula, correo, telefono, direccion, id_municipio, contrasena } = req.body || {};

    if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
        return res.status(400).json({ success: false, error: 'Por favor completa el campo Nombre.' });
    }
    if (!apellido || typeof apellido !== 'string' || !apellido.trim()) {
        return res.status(400).json({ success: false, error: 'Por favor completa el campo Apellido.' });
    }
    if (!cedula || typeof cedula !== 'string' || !cedula.trim()) {
        return res.status(400).json({ success: false, error: 'Por favor completa el campo Cédula.' });
    }
    if (!correo || typeof correo !== 'string' || !correo.trim()) {
        return res.status(400).json({ success: false, error: 'Por favor completa el campo Correo Electrónico.' });
    }
    if (!telefono || typeof telefono !== 'string' || !telefono.trim()) {
        return res.status(400).json({ success: false, error: 'Por favor completa el campo Teléfono.' });
    }
    if (!direccion || typeof direccion !== 'string' || !direccion.trim()) {
        return res.status(400).json({ success: false, error: 'Por favor completa el campo Dirección Específica.' });
    }
    if (!id_municipio) {
        return res.status(400).json({ success: false, error: 'Por favor selecciona un Municipio / Provincia.' });
    }
    if (!contrasena || typeof contrasena !== 'string' || contrasena.length < 8) {
        return res.status(400).json({ success: false, error: 'La contraseña debe tener al menos 8 caracteres.' });
    }

    try {
        console.log('🔄 Recibiendo datos para registrar a:', nombre);

        const duplicate = await pool.query(
            'SELECT ID_Cliente FROM Clientes WHERE Cedula = $1 OR Correo = $2',
            [cedula.trim(), correo.trim().toLowerCase()]
        );
        if (duplicate.rows.length) return res.status(409).json({ success: false, error: 'Ya existe una cuenta con esa cédula o correo.' });

        const passwordHash = await hashPassword(contrasena);

        const resultadoCliente = await pool.query(
            `INSERT INTO Clientes (Nombre, Apellido, Cedula, Correo, Telefono, Direccion, ID_Empresa, ID_Municipio)
             VALUES ($1, $2, $3, $4, $5, $6, 1, $7)
             RETURNING ID_Cliente`,
            [nombre.trim(), apellido.trim(), cedula.trim(), correo.trim().toLowerCase(), telefono.trim(), direccion.trim(), parseInt(id_municipio) || 1]
        );

        const nuevoIdCliente = resultadoCliente.rows[0].id_cliente;

        await pool.query(
            'INSERT INTO Credenciales (ID_Cliente, Contrasena) VALUES ($1, $2)',
            [nuevoIdCliente, passwordHash]
        );

        console.log('✅ ¡Cliente y credenciales guardados con éxito en Supabase!');
        res.status(200).json({ success: true, message: '¡Registrado con éxito!' });

    } catch (error) {
        console.error("❌ Error en el registro:", error);
        res.status(500).json({ success: false, error: publicError(error) });
    }
});

// ===================================================
// ENDPOINT 2: INICIAR SESIÓN (LOGIN)
// ===================================================
app.post('/api/login', async (req, res) => {
    const { correo, usuario, password } = req.body || {};
    const identificador = typeof usuario === 'string' ? usuario.trim() : typeof correo === 'string' ? correo.trim() : '';

    if (!identificador || typeof password !== 'string' || !password.length) {
        return res.status(400).json({ success: false, error: 'Ingresa tu correo o usuario y contraseña.' });
    }

    if (staffAccounts[identificador.toLowerCase()]) {
        try {
            const staff = await authenticateStaff(identificador, password);
            if (!staff) return res.status(401).json({ success: false, error: 'Usuario o contraseña incorrectos.' });
            const token = createSessionToken({ id: null, username: staff.username, role: staff.role });
            setSessionCookie(res, token);
            return res.status(200).json({
                success: true,
                message: 'Sesión iniciada.',
                usuario: {
                    id: null,
                    nombre: staff.nombre,
                    role: staff.role,
                    roleLabel: staff.roleLabel,
                    permissions: staff.permissions,
                    token
                }
            });
        } catch (error) {
            console.error('❌ Error al validar la cuenta interna:', error.code || error.name || 'LOGIN_ERROR');
            return res.status(401).json({ success: false, error: 'Usuario o contraseña incorrectos.' });
        }
    }

    try {
        console.log('🔄 Intentando iniciar sesión para el correo:', identificador);

        const result = await pool.query(
            `SELECT c.ID_Cliente, c.Nombre, cr.Contrasena AS PasswordHash 
             FROM Clientes c
             INNER JOIN Credenciales cr ON c.ID_Cliente = cr.ID_Cliente
             WHERE LOWER(c.Correo) = $1
             LIMIT 1`,
            [identificador.toLowerCase()]
        );

        if (result.rows.length > 0 && await verifyPassword(password, result.rows[0].passwordhash)) {
            const usuario = result.rows[0];
            const token = createSessionToken({ id: usuario.id_cliente, role: 'customer' });
            setSessionCookie(res, token);
            console.log('✅ Login exitoso para:', usuario.nombre);
            res.status(200).json({
                success: true,
                message: '¡Bienvenido/a!',
                usuario: {
                    id: usuario.id_cliente,
                    nombre: usuario.nombre,
                    role: 'customer',
                    roleLabel: 'Cliente',
                    token
                }
            });
        } else {
            console.log('❌ Login fallido para el correo:', identificador);
            res.status(401).json({ success: false, error: 'Usuario o contraseña incorrectos.' });
        }

    } catch (error) {
        console.error("❌ Error en el login:", error);
        res.status(500).json({ success: false, error: publicError(error) });
    }
});

// ===================================================
// ENDPOINT: VALIDAR CUENTA
// ===================================================
app.get('/api/cuenta', async (req, res) => {
    const session = getSessionFromRequest(req);
    if (!session) return res.status(401).json({ success: false, error: 'Inicia sesión nuevamente.' });

    if (session.role !== 'customer') {
        const account = staffAccounts[String(session.username || '').toLowerCase()];
        if (!account || account.role !== session.role) {
            return res.status(403).json({ success: false, error: 'La cuenta interna no tiene un rol válido.' });
        }
        return res.json({
            success: true,
            cuenta: {
                nombre: account.label,
                role: account.role,
                roleLabel: account.label,
                permissions: account.permissions
            }
        });
    }

    try {
        const result = await pool.query(
            `SELECT ID_Cliente, Nombre, Apellido, Cedula, Correo, Telefono, Direccion
             FROM Clientes
             WHERE ID_Cliente = $1`,
            [Number(session.id)]
        );
        if (!result.rows.length) {
            return res.status(404).json({ success: false, error: 'No se encontró la cuenta del cliente.' });
        }
        const cliente = result.rows[0];
        return res.json({
            success: true,
            cuenta: {
                id: cliente.id_cliente,
                nombre: cliente.nombre,
                apellido: cliente.apellido,
                cedula: cliente.cedula,
                correo: cliente.correo,
                telefono: cliente.telefono,
                direccion: cliente.direccion,
                role: 'customer',
                roleLabel: 'Cliente'
            }
        });
    } catch (error) {
        console.error('❌ Error al consultar el perfil:', error);
        return res.status(500).json({ success: false, error: publicError(error) });
    }
});

app.post('/api/logout', (req, res) => {
    const session = getSessionFromRequest(req);
    if (!session) {
        res.clearCookie(sessionCookieName, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/'
        });
        return res.status(401).json({ success: false, error: 'La sesión ya no es válida.' });
    }
    for (const [jti, expiresAt] of revokedSessions) {
        if (expiresAt <= Date.now()) revokedSessions.delete(jti);
    }
    revokedSessions.set(session.jti, session.exp);
    res.clearCookie(sessionCookieName, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/'
    });
    res.status(204).end();
});

// ===================================================
// ENDPOINT 3: PROCESAR COMPRA DEL CARRITO
// ===================================================
app.post('/api/carrito/comprar', async (req, res) => {
    const { id_cliente, productos, contacto, metodo_pago } = req.body || {};
    if (!Number.isInteger(Number(id_cliente)) || Number(id_cliente) < 1 || !Array.isArray(productos) || productos.length === 0 || productos.length > 100) {
        return res.status(400).json({ success: false, error: 'El cliente o el carrito no son válidos.' });
    }
    if (!contacto || !['correo', 'nombre', 'apellido', 'direccion', 'telefono', 'provincia'].every(key => typeof contacto[key] === 'string' && contacto[key].trim()) || metodo_pago !== 'contra_entrega') {
        return res.status(400).json({ success: false, error: 'Completa los datos de entrega y selecciona el método de pago disponible.' });
    }
    if (productos.some(producto => !producto || typeof producto.nombre !== 'string' || !Number.isInteger(Number(producto.cantidad)) || Number(producto.cantidad) < 1 || !Number.isFinite(Number(producto.precio)) || Number(producto.precio) <= 0)) {
        return res.status(400).json({ success: false, error: 'Hay productos con cantidades o precios inválidos.' });
    }
    const bearerToken = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const session = readSessionToken(bearerToken);
    if (!session || session.role !== 'customer' || Number(session.id) !== Number(id_cliente)) {
        return res.status(401).json({ success: false, error: 'Inicia sesión nuevamente para confirmar el pedido.' });
    }
    const subtotal = productos.reduce((sum, producto) => sum + Number(producto.precio) * Number(producto.cantidad), 0);
    const costoEnvio = ['Santiago', 'Distrito Nacional'].includes(contacto.provincia) ? 200 : 350;
    const total = subtotal + costoEnvio;

    const client = await pool.connect();
    try {
        console.log(`🔄 Procesando orden para el Cliente ID: ${id_cliente}`);

        const cliente = await client.query(
            'SELECT ID_Cliente FROM Clientes WHERE ID_Cliente = $1',
            [Number(id_cliente)]
        );
        if (!cliente.rows.length) return res.status(401).json({ success: false, error: 'La cuenta no existe. Inicia sesión nuevamente.' });

        await client.query(
            'UPDATE Clientes SET Telefono = $1, Direccion = $2 WHERE ID_Cliente = $3',
            [contacto.telefono.trim(), contacto.direccion.trim(), Number(id_cliente)]
        );

        await client.query('BEGIN');

        const maxPedido = await client.query('SELECT COALESCE(MAX(ID_Pedido), 0) AS maxp FROM Pedidos FOR UPDATE');
        const maxFactura = await client.query('SELECT COALESCE(MAX(ID_Factura), 0) AS maxf FROM Facturas FOR UPDATE');
        const maxDetalle = await client.query('SELECT COALESCE(MAX(ID_Detalle_Factura), 0) AS maxd FROM Detalle_Facturas FOR UPDATE');

        let nuevoIdPedido = (maxPedido.rows[0].maxp || 0) + 1;
        let nuevoIdFactura = (maxFactura.rows[0].maxf || 0) + 1;
        let nuevoIdDetalle = (maxDetalle.rows[0].maxd || 0) + 1;

        const fechaActual = new Date().toISOString().split('T')[0];

        await client.query(
            `INSERT INTO Pedidos (ID_Pedido, Fecha_Pedido, Estado_Pedido, ID_Cliente, ID_Empleado, ID_Empresa) 
             VALUES ($1, $2, 'Pendiente', $3, 1, 1)`,
            [nuevoIdPedido, fechaActual, id_cliente]
        );

        await client.query(
            `INSERT INTO Facturas (ID_Factura, Fecha_Factura, Total, ID_Pedido) 
             VALUES ($1, $2, $3, $4)`,
            [nuevoIdFactura, fechaActual, total, nuevoIdPedido]
        );

        for (let prod of productos) {
            const prodRes = await client.query(
                'SELECT ID_Producto FROM Productos WHERE Nombre = $1 LIMIT 1',
                [prod.nombre]
            );

            if (prodRes.rows.length === 0) throw new Error(`Producto no encontrado: ${prod.nombre}`);
            const id_producto_db = prodRes.rows[0].id_producto;

            await client.query(
                `INSERT INTO Detalle_Facturas (ID_Detalle_Factura, Cantidad, Precio, ID_Factura, ID_Producto, ID_Empleado) 
                 VALUES ($1, $2, $3, $4, $5, 1)`,
                [nuevoIdDetalle, prod.cantidad, prod.precio, nuevoIdFactura, id_producto_db]
            );

            nuevoIdDetalle++;
        }

        await client.query('COMMIT');
        console.log(`✅ ¡Venta completada con éxito! Factura N°: ${nuevoIdFactura}`);
        res.status(200).json({ success: true, message: '¡Compra procesada y registrada en la base de datos!' });

    } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        console.error("❌ Error al procesar la compra:", error);
        res.status(500).json({ success: false, error: publicError(error) });
    } finally {
        client.release();
    }
});

app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, error: 'Ruta de API no encontrada.' });
});

app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);

    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
        ? error.status
        : 500;
    console.error('❌ Error procesando la solicitud HTTP:', error);
    return res.status(status).json({
        success: false,
        error: status === 400 ? 'El cuerpo JSON enviado no es válido.' : 'Error interno del servidor.'
    });
});

// ===================================================
// ENCENDER EL SERVIDOR
// ===================================================
const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
    console.log('🚀 ===================================================');
    console.log(`🚀 Servidor de GingerMilk corriendo en http://localhost:${PORT}`);
    console.log('🚀 ===================================================');
});