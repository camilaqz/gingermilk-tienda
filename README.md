# Ginger Milk: ejecución local

1. El inicio de sesión de los usuarios internos no requiere ejecutar scripts SQL ni cambiar la estructura o los datos de la base de datos. Para el registro e inicio de sesión de clientes, la base debe tener las tablas actuales `Clientes` y `Credenciales`.
2. Usa **Node.js 20 o superior**, verifica que Windows tenga instalado **ODBC Driver 18 for SQL Server** y que tu cuenta de Windows tenga permisos sobre la base de datos. El servidor usa autenticación integrada.
3. En la carpeta del proyecto, ejecuta `npm install` una vez y luego `node server.js`.
4. Abre `http://localhost:3000/pags/index.html`. El diagnóstico de SQL está en `http://localhost:3000/api/health`.

La conexión predeterminada usa la instancia y base indicadas. Si cambian, se pueden configurar con `SQL_SERVER`, `SQL_DATABASE` y `SQL_DRIVER`.

Las contraseñas nuevas se guardan mediante `scrypt`. Las cuentas que existían antes de agregar `PasswordHash` no tienen contraseña: necesitan un proceso seguro de restablecimiento antes de iniciar sesión. Los usuarios `gingermilk_admin`, `gingermilk_empleado` y `fixocargo_operador` se autentican directamente contra SQL Server con sus propias credenciales; estas no se guardan en la aplicación. La instancia debe permitir autenticación de SQL Server y cada cuenta debe poder conectarse a `GingerMilk_BD`. El panel interno se muestra según el rol asignado a cada usuario y sus áreas permitidas; los permisos de datos siguen dependiendo de los permisos configurados en SQL Server. No se crean ni alteran tablas para habilitar este acceso.

Los clientes continúan en la tienda después de iniciar sesión; el botón de cuenta muestra su información y **Cerrar sesión** termina la sesión. El personal va al panel interno, con funciones distintas para administrador, empleado y operador de Fixocargo. La sesión dura hasta 8 horas como máximo y el servidor invalida su token al cerrar sesión. El perfil se obtiene desde el servidor y el checkout de clientes exige una sesión de cliente, no una sesión interna.

El checkout guarda el pedido y coordina pago contra entrega; **no procesa tarjetas** hasta integrar una pasarela de pago.
