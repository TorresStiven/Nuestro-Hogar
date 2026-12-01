/*
   Nuestro Hogar · Servidor y API REST (versión 0.2)
   --------------------------------------------------
   Este archivo cumple dos funciones:
   1. Entrega las páginas de la aplicación (HTML, CSS, JS e imágenes).
   2. Expone la API /api/tareas, que recibe las peticiones del módulo
      Convivencia y las guarda en MySQL.

   Ejecutar:  npm start   (desde la carpeta server)
   Abrir:     http://localhost:3000
*/

const path = require("path");

// Las variables de .env deben cargarse antes de crear la conexión con MySQL.
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const db = require("./db");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.join(__dirname, "..");

const ASSIGNEES = ["Stiven", "Ana"];

// ------------------------------------------------------------------
// 1. MIDDLEWARE
// ------------------------------------------------------------------

// express.json() reemplaza a body-parser, que ya viene incluido en Express.
// El límite evita que alguien envíe cuerpos enormes para saturar el servidor.
app.use(express.json({ limit: "10kb" }));

// Solo publico las carpetas del frontend. Si publicara la raíz completa,
// cualquiera podría descargar server/.env con la contraseña de la base de datos.
app.use("/pages", express.static(path.join(ROOT, "pages")));
app.use("/scripts", express.static(path.join(ROOT, "scripts")));
app.use("/styles", express.static(path.join(ROOT, "styles")));
app.use("/assets", express.static(path.join(ROOT, "assets")));

app.get(["/", "/index.html"], (req, res) => {
    res.sendFile(path.join(ROOT, "index.html"));
});

// ------------------------------------------------------------------
// 2. FUNCIONES DE APOYO
// ------------------------------------------------------------------

// La base de datos usa nombres en español; el frontend ya trabajaba con
// estos nombres, así que traduzco aquí y no tengo que cambiar la interfaz.
function toTask(row) {
    return {
        id: row.id,
        title: row.titulo,
        assignee: row.responsable,
        points: row.puntos,
        date: row.fecha_limite || "",
        completed: Boolean(row.completada),
        createdAt: row.creada_en
    };
}

// Nunca confío solo en la validación del navegador: cualquier persona puede
// enviar una petición directa a la API sin pasar por el formulario.
function validateTask(body) {
    const errors = [];

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const assignee = body.assignee;
    const points = Number(body.points);
    const date = body.date || "";

    if (title.length === 0 || title.length > 80) {
        errors.push("El título es obligatorio y debe tener máximo 80 caracteres.");
    }

    if (!ASSIGNEES.includes(assignee)) {
        errors.push("El responsable debe ser Stiven o Ana.");
    }

    if (!Number.isInteger(points) || points < 1 || points > 5) {
        errors.push("Los puntos deben ser un número entero entre 1 y 5.");
    }

    if (date !== "" && !isValidDate(date)) {
        errors.push("La fecha límite no es válida.");
    }

    return { errors, task: { title, assignee, points, date } };
}

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().startsWith(value);
}

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

const SELECT_TASKS = `
    SELECT t.id, t.titulo, i.nombre AS responsable, t.puntos,
           t.fecha_limite, t.completada, t.creada_en
    FROM tareas t
    INNER JOIN integrantes i ON i.id = t.integrante_id
`;

// ------------------------------------------------------------------
// 3. RUTAS DE LA API
// ------------------------------------------------------------------

// Estado del servidor y de la conexión con MySQL.
app.get("/api/salud", async (req, res) => {
    try {
        await db.query("SELECT 1");
        res.json({ success: true, database: "conectada" });
    } catch (error) {
        console.error("MySQL no responde:", error.message);
        res.status(503).json({ success: false, database: "sin conexión" });
    }
});

// Listar todas las tareas.
app.get("/api/tareas", async (req, res, next) => {
    try {
        const [rows] = await db.query(`${SELECT_TASKS} ORDER BY t.creada_en, t.id`);
        res.json({ success: true, data: rows.map(toTask) });
    } catch (error) {
        next(error);
    }
});

// Crear una tarea.
app.post("/api/tareas", async (req, res, next) => {
    const { errors, task } = validateTask(req.body || {});

    if (errors.length > 0) {
        return res.status(400).json({ success: false, message: errors.join(" ") });
    }

    try {
        // Los signos ? son consultas parametrizadas: mysql2 escapa cada valor,
        // así un texto como "'; DROP TABLE tareas; --" se guarda como texto
        // y no se ejecuta como SQL (inyección SQL).
        const [result] = await db.execute(
            `INSERT INTO tareas (titulo, integrante_id, puntos, fecha_limite)
             SELECT ?, id, ?, ? FROM integrantes WHERE nombre = ?`,
            [task.title, task.points, task.date || null, task.assignee]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "El responsable no existe en la base de datos."
            });
        }

        const [rows] = await db.execute(`${SELECT_TASKS} WHERE t.id = ?`, [result.insertId]);

        res.status(201).json({
            success: true,
            message: "Tarea registrada.",
            data: toTask(rows[0])
        });
    } catch (error) {
        next(error);
    }
});

// Marcar una tarea como completada o pendiente.
app.patch("/api/tareas/:id", async (req, res, next) => {
    const id = parseId(req.params.id);
    const completed = req.body ? req.body.completed : undefined;

    if (!id) {
        return res.status(400).json({ success: false, message: "Identificador no válido." });
    }

    if (typeof completed !== "boolean") {
        return res.status(400).json({
            success: false,
            message: "El campo completed debe ser verdadero o falso."
        });
    }

    try {
        const [result] = await db.execute(
            "UPDATE tareas SET completada = ? WHERE id = ?",
            [completed, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "La tarea no existe." });
        }

        const [rows] = await db.execute(`${SELECT_TASKS} WHERE t.id = ?`, [id]);
        res.json({ success: true, data: toTask(rows[0]) });
    } catch (error) {
        next(error);
    }
});

// Eliminar una tarea.
app.delete("/api/tareas/:id", async (req, res, next) => {
    const id = parseId(req.params.id);

    if (!id) {
        return res.status(400).json({ success: false, message: "Identificador no válido." });
    }

    try {
        const [result] = await db.execute("DELETE FROM tareas WHERE id = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "La tarea no existe." });
        }

        res.json({ success: true, message: "Tarea eliminada." });
    } catch (error) {
        next(error);
    }
});

// Cualquier otra ruta de la API no existe.
app.use("/api", (req, res) => {
    res.status(404).json({ success: false, message: "Ruta no encontrada." });
});

// ------------------------------------------------------------------
// 4. MANEJO DE ERRORES
// ------------------------------------------------------------------

// El detalle técnico se queda en la consola del servidor; al navegador solo
// le llega un mensaje general para no revelar la estructura interna.
app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "El JSON enviado no es válido." });
    }

    console.error("Error en la API:", error.message);
    res.status(500).json({
        success: false,
        message: "Ocurrió un problema en el servidor. Inténtalo nuevamente."
    });
});

// ------------------------------------------------------------------
// 5. INICIAR EL SERVIDOR
// ------------------------------------------------------------------

// Si se ejecuta con "node app.js" se inicia el servidor; si otro archivo lo
// importa (por ejemplo, una prueba), solo se exporta la aplicación.
if (require.main === module) {
    app.listen(PORT, async () => {
        console.log(`Nuestro Hogar está en http://localhost:${PORT}`);

        try {
            await db.query("SELECT 1");
            console.log("Conexión con MySQL exitosa.");
        } catch (error) {
            console.error("No se pudo conectar con MySQL:", error.message);
            console.error("Revisa que MySQL esté encendido y los datos de server/.env.");
        }
    });
}

module.exports = app;
