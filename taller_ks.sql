-- Base de datos del Taller de Repuestos KS
CREATE DATABASE IF NOT EXISTS taller_ks CHARACTER SET utf8mb4;
USE taller_ks;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,          -- hash de bcrypt, nunca la clave
  rol VARCHAR(20) NOT NULL DEFAULT 'usuario'
);

CREATE TABLE IF NOT EXISTS repuestos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(30) NOT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL,
  categoria VARCHAR(30) NOT NULL,
  marca VARCHAR(60) NOT NULL,
  compatibilidad VARCHAR(150) NOT NULL,
  precio DECIMAL(12,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 0,
  ubicacion VARCHAR(60) NOT NULL,
  proveedor VARCHAR(100) NOT NULL,
  descripcion TEXT NULL,
  estado VARCHAR(10) NOT NULL DEFAULT 'activo',
  foto VARCHAR(255) NULL
);

INSERT INTO repuestos
(sku, nombre, categoria, marca, compatibilidad, precio, stock, stock_minimo, ubicacion, proveedor, descripcion, estado, foto) VALUES
('FIL-001','Filtro de aceite','Filtros','Bosch','Renault Logan 1.6 2010-2020',38000,18,5,'Estante A-02','Autopartes Andina','Filtro de aceite de alto rendimiento.','activo','images/repuestos/filtro-aceite.jpg'),
('FIL-002','Filtro de aire','Filtros','Mann','Chevrolet Spark GT 2012-2020',32000,3,5,'Estante A-03','Autopartes Andina','Filtro de aire de motor.','activo','images/repuestos/filtro-aire.jpg'),
('FRE-001','Pastillas de freno delanteras','Frenos','Brembo','Mazda 3 2014-2019',95000,2,6,'Estante B-01','Frenos del Caribe','Juego de pastillas cerámicas.','activo','images/repuestos/pastillas-freno.jpg'),
('ENC-001','Bujía de encendido','Encendido','NGK','Renault Sandero 1.6 2012-2022',18000,40,10,'Estante C-04','Autopartes Andina','Bujía de níquel.','activo','images/repuestos/bujia-encendido.jpg'),
('MOT-001','Correa de distribución','Motor','Gates','Kia Picanto 1.0 2012-2020',120000,7,4,'Estante D-02','Repuestos del Valle','Correa dentada reforzada.','activo','images/repuestos/correa-distribucion.jpg'),
('SUS-001','Amortiguador delantero','Suspensión','Monroe','Chevrolet Aveo 2008-2016',185000,4,4,'Estante E-01','Repuestos del Valle','Amortiguador hidráulico.','activo','images/repuestos/amortiguador-delantero.jpg');
