/*
   Conexión con MySQL
   ------------------
   Uso un "pool" de conexiones en lugar de una sola conexión: el pool reutiliza
   conexiones abiertas y, si una se cae, crea otra sin detener el servidor.
*/

const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "nuestro_hogar",
    charset: "utf8mb4",
    // Las fechas DATE llegan como texto "AAAA-MM-DD", igual que las usa el formulario.
    dateStrings: true,
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool;
