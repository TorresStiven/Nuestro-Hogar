# Nuestro Hogar

Aplicación web para organizar la convivencia y conservar recuerdos compartidos.
Es un proyecto académico construido con HTML, CSS y JavaScript en el frontend,
y con Node.js, Express y MySQL en el backend.

## Estado actual · versión 0.3

- **Inicio:** bienvenida, navegación y resumen de tareas pendientes.
- **Convivencia:** creación, asignación, seguimiento y filtrado de tareas.
  **Desde la versión 0.2 las tareas se guardan en MySQL** mediante una API REST.
- **Interfaz (versión 0.3):** hoja `styles/styles.css` con la base del taller
  adaptada y mejoras de usabilidad y accesibilidad (foco visible, validación
  visual de campos y diseño responsive).
- **Nuestros Instantes:** registro de recuerdos con fotografía, descripción y
  fecha. Sigue guardándose en el navegador (`localStorage` e IndexedDB).

```text
Navegador (HTML · CSS · JS)  ──fetch / JSON──▶  API (Node.js + Express)  ──SQL──▶  MySQL
```

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior.
- MySQL 8 o MariaDB 10.4 o superior. Con XAMPP también funciona (incluye
  MariaDB y phpMyAdmin).

## Cómo ejecutar

1. **Crear la base de datos.** Abre phpMyAdmin (`http://localhost/phpmyadmin`),
   entra a la pestaña **SQL**, pega el contenido de
   [`database/nuestro_hogar.sql`](database/nuestro_hogar.sql) y pulsa
   **Continuar**. También puedes usar la consola:

   ```bash
   mysql -u root -p < database/nuestro_hogar.sql
   ```

2. **Configurar la conexión.** Dentro de `server/`, copia `.env.example` con el
   nombre `.env` y escribe tu usuario y contraseña de MySQL.

3. **Instalar e iniciar el servidor:**

   ```bash
   cd server
   npm install
   npm start
   ```

4. Abre **http://localhost:3000** en el navegador.

> Ya no basta con abrir `index.html` con doble clic: Convivencia necesita que el
> servidor esté encendido para leer y guardar las tareas.

## API

| Método | Ruta | Acción |
| --- | --- | --- |
| `GET` | `/api/salud` | Comprueba el servidor y la conexión con MySQL. |
| `GET` | `/api/tareas` | Lista todas las tareas. |
| `POST` | `/api/tareas` | Crea una tarea. |
| `PATCH` | `/api/tareas/:id` | Marca una tarea como completada o pendiente. |
| `DELETE` | `/api/tareas/:id` | Elimina una tarea. |

Ejemplo de cuerpo para crear una tarea:

```json
{
  "title": "Organizar la cocina",
  "assignee": "Stiven",
  "points": 3,
  "date": "2026-12-05"
}
```

## Estructura

```text
Nuestro Hogar/
├── assets/images/          Recursos visuales
├── database/
│   └── nuestro_hogar.sql   Creación de la base de datos y las tablas
├── docs/                   Documentación del proyecto
├── pages/                  Convivencia e Instantes
├── scripts/
│   ├── api.js              Peticiones fetch() a la API
│   ├── messages.js         Mensajes en la página (reemplazan a alert)
│   ├── app.js · tasks.js · moments.js · storage.js · components.js
├── server/
│   ├── app.js              Servidor Express y rutas de la API
│   ├── db.js               Conexión con MySQL
│   ├── .env.example        Plantilla de configuración
│   └── package.json
├── styles/styles.css
└── index.html
```

Consulta [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md) para conocer las
responsabilidades de cada archivo y [`docs/MANUAL-DE-USO.md`](docs/MANUAL-DE-USO.md)
para usar la aplicación.

## Vistas del proyecto

| Inicio | Convivencia | Instantes (mockup) |
| --- | --- | --- |
| <img src="docs/screenshots/inicio.png" alt="Vista de la página de inicio" width="260"> | <img src="docs/screenshots/convivencia.png" alt="Vista de la página de convivencia" width="260"> | <img src="docs/screenshots/instantes-mockup.png" alt="Diseño de referencia de Nuestros Instantes" width="260"> |

## Seguridad aplicada

- Consultas parametrizadas (`?`) para evitar inyección SQL.
- Validación de los datos en el servidor, no solo en el navegador.
- Las credenciales viven en `server/.env`, que no se sube a GitHub.
- El servidor publica solo las carpetas del frontend, nunca `server/` ni
  `database/`.
- Los textos del usuario se muestran con `textContent`, nunca como HTML.

## Alcance y privacidad

Las tareas quedan en la base de datos MySQL del equipo donde corre el servidor.
Los recuerdos y fotografías siguen en el navegador. La aplicación todavía no
tiene cuentas de usuario ni está publicada en internet.

La fotografía de portada se incluye en el repositorio público, por lo que puede
ser vista y descargada por otras personas.
