-- Ejecuta este script una sola vez en GingerMilk_BD antes de iniciar el servidor.
-- Las cuentas existentes quedan con contraseña NULL; un administrador debe
-- establecer un flujo de restablecimiento/verificación antes de habilitarlas.
IF COL_LENGTH('dbo.Clientes', 'PasswordHash') IS NULL
BEGIN
    ALTER TABLE dbo.Clientes ADD PasswordHash VARCHAR(256) NULL;
END;
GO
