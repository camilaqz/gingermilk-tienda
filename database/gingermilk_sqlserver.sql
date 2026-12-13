CREATE DATABASE gingermilk_db;
GO
USE gingermilk_db;
GO

CREATE TABLE productos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0
);

CREATE TABLE pedidos (
    id VARCHAR(20) PRIMARY KEY,
    cliente VARCHAR(120) NOT NULL,
    productos VARCHAR(MAX) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    estado VARCHAR(50) NOT NULL DEFAULT 'Pendiente'
);

CREATE TABLE usuarios (
    id INT IDENTITY(1,1) PRIMARY KEY,
    usuario VARCHAR(80) NOT NULL,
    correo VARCHAR(120) NOT NULL,
    rol VARCHAR(80) NOT NULL,
    permisos VARCHAR(150) NOT NULL
);
GO