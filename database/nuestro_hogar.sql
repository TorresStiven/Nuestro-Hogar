-- =====================================================================
-- Nuestro Hogar · Base de datos (versión 0.2)
-- Se puede ejecutar completo desde la pestaña "SQL" de phpMyAdmin
-- o desde la consola: mysql -u root -p < database/nuestro_hogar.sql
-- =====================================================================

-- utf8mb4 permite guardar tildes, la ñ y emojis sin perder caracteres.
CREATE DATABASE IF NOT EXISTS nuestro_hogar
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_general_ci;

USE nuestro_hogar;

-- ---------------------------------------------------------------------
-- Integrantes del hogar
-- Separo a las personas en su propia tabla para no repetir el nombre en
-- cada tarea y para poder agregar más integrantes en el futuro.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS integrantes (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombre     VARCHAR(40)  NOT NULL,
    creado_en  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_integrantes_nombre (nombre)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- Tareas del módulo Convivencia
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tareas (
    id             INT UNSIGNED     NOT NULL AUTO_INCREMENT,
    titulo         VARCHAR(80)      NOT NULL,
    integrante_id  INT UNSIGNED     NOT NULL,
    puntos         TINYINT UNSIGNED NOT NULL DEFAULT 3,
    fecha_limite   DATE             NULL,
    completada     BOOLEAN          NOT NULL DEFAULT FALSE,
    creada_en      TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizada_en TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP
                                    ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    -- La base de datos también protege la regla de 1 a 5 puntos.
    CONSTRAINT chk_tareas_puntos CHECK (puntos BETWEEN 1 AND 5),
    -- No se puede borrar un integrante que todavía tenga tareas.
    CONSTRAINT fk_tareas_integrante
        FOREIGN KEY (integrante_id) REFERENCES integrantes (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE = InnoDB;

-- Integrantes iniciales (INSERT IGNORE evita duplicados si el script se repite).
INSERT IGNORE INTO integrantes (nombre) VALUES ('Stiven'), ('Ana');

-- ---------------------------------------------------------------------
-- Usuario propio para la aplicación (opcional, recomendado)
-- La API no debería conectarse con root. Cambia la contraseña antes de
-- ejecutar estas líneas y usa los mismos datos en server/.env
-- ---------------------------------------------------------------------
-- CREATE USER IF NOT EXISTS 'hogar_app'@'localhost' IDENTIFIED BY 'cambia_esta_clave';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON nuestro_hogar.* TO 'hogar_app'@'localhost';
-- FLUSH PRIVILEGES;
