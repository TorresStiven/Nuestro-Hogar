# Arquitectura

## Arquitectura actual · versión 0.2

Nuestro Hogar pasó de ser una aplicación solo de frontend a una arquitectura
cliente-servidor de tres capas para el módulo Convivencia:

```text
┌──────────────────────────┐   fetch() + JSON   ┌──────────────────────────┐   SQL    ┌──────────────┐
│  Cliente (navegador)     │ ─────────────────▶ │  Servidor                │ ───────▶ │  MySQL       │
│  HTML · CSS · JavaScript │ ◀───────────────── │  Node.js + Express       │ ◀─────── │  nuestro_    │
│  api.js · tasks.js       │   respuesta JSON   │  server/app.js · db.js   │          │  hogar       │
└──────────────────────────┘                    └──────────────────────────┘          └──────────────┘
        │
        └── localStorage + IndexedDB: recuerdos y fotografías (sin cambios)
```

El mismo servidor Express entrega las páginas y responde a la API, así que el
frontend y la API comparten el origen `http://localhost:3000` y no hace falta
configurar CORS.

## Recorrido de una tarea nueva

1. El usuario llena el formulario de Convivencia y pulsa **Agregar tarea**.
2. `tasks.js` valida los datos y llama a `NuestroHogarApi.createTask()`.
3. `api.js` envía un `POST /api/tareas` con el cuerpo en JSON.
4. `server/app.js` lee el JSON con `express.json()` y vuelve a validar.
5. Se ejecuta un `INSERT` parametrizado en la tabla `tareas`.
6. MySQL asigna el `id` (AUTO_INCREMENT) y el servidor responde `201` con la
   tarea guardada.
7. `tasks.js` agrega la tarea a la lista, actualiza los indicadores y muestra
   un mensaje con `aria-live`.

## Estructura de carpetas

| Ruta | Responsabilidad |
| --- | --- |
| `index.html` | Portada, accesos a los módulos y resumen de tareas. |
| `pages/convivencia.html` | Interfaz de administración de tareas del hogar. |
| `pages/instantes.html` | Formulario y galería de recuerdos. |
| `styles/styles.css` | Identidad visual, componentes compartidos y reglas responsive. |
| `scripts/components.js` | Genera la navegación compartida y resalta la página activa. |
| `scripts/api.js` | Centraliza las peticiones `fetch()` y el manejo de errores HTTP. |
| `scripts/messages.js` | Muestra avisos dentro de la página en lugar de `alert()`. |
| `scripts/app.js` | Actualiza la fecha y pide a la API el resumen de tareas de Inicio. |
| `scripts/tasks.js` | Gestiona tareas, filtros, indicadores y puntos usando la API. |
| `scripts/moments.js` | Gestiona el formulario, la galería y las acciones de recuerdos. |
| `scripts/storage.js` | Encapsula el almacenamiento local de recuerdos e imágenes. |
| `server/app.js` | Servidor Express: archivos estáticos, rutas de la API y errores. |
| `server/db.js` | Pool de conexiones con MySQL (`mysql2/promise`). |
| `server/.env.example` | Plantilla de variables de entorno de la conexión. |
| `database/nuestro_hogar.sql` | Creación de la base de datos, tablas y datos iniciales. |
| `assets/images/` | Recursos visuales de la interfaz, incluida la foto de portada. |
| `docs/` | Visión, arquitectura, funcionalidades e historial del proyecto. |

## Base de datos

```text
integrantes                      tareas
───────────────                  ─────────────────────────────
id (PK)          ◀───────────┐   id (PK, AUTO_INCREMENT)
nombre (UNIQUE)              │   titulo        VARCHAR(80)
creado_en                    └── integrante_id (FK)
                                 puntos        TINYINT · CHECK 1 a 5
                                 fecha_limite  DATE (opcional)
                                 completada    BOOLEAN
                                 creada_en / actualizada_en
```

- La relación es de uno a muchos: un integrante puede tener muchas tareas.
- `ON DELETE RESTRICT` impide borrar un integrante que todavía tenga tareas.
- La restricción `CHECK` repite en la base de datos la regla de 1 a 5 puntos.
- Se usa `utf8mb4` para guardar tildes, la ñ y emojis.

## API REST

| Método | Ruta | Respuesta correcta | Errores posibles |
| --- | --- | --- | --- |
| `GET` | `/api/salud` | `200` | `503` si MySQL no responde |
| `GET` | `/api/tareas` | `200` con la lista | `500` |
| `POST` | `/api/tareas` | `201` con la tarea creada | `400` datos inválidos, `500` |
| `PATCH` | `/api/tareas/:id` | `200` con la tarea actualizada | `400`, `404`, `500` |
| `DELETE` | `/api/tareas/:id` | `200` | `400`, `404`, `500` |

Todas las respuestas tienen la forma `{ "success": true|false, ... }`. Los
errores incluyen un `message` pensado para mostrarse al usuario; el detalle
técnico solo se escribe en la consola del servidor.

## Seguridad

- **Inyección SQL:** todas las consultas usan marcadores `?` (`db.execute`).
- **Validación doble:** el navegador valida para dar una respuesta rápida y el
  servidor valida porque cualquiera puede llamar a la API directamente.
- **Credenciales:** se leen de `server/.env` con `dotenv`; el archivo está en
  `.gitignore`. Se recomienda un usuario de MySQL con permisos mínimos.
- **Archivos públicos:** `express.static` solo publica `pages`, `scripts`,
  `styles` y `assets`. Las rutas `/server/.env` y `/database/...` responden 404.
- **XSS:** los datos del usuario se insertan con `textContent`.
- **Tamaño de las peticiones:** `express.json({ limit: "10kb" })`.

## Persistencia de recuerdos

`scripts/storage.js` guarda los metadatos bajo la clave
`nuestroHogar_instantes` en `localStorage`, y cada fotografía en la base
IndexedDB `NuestroHogarDB`, dentro del almacén `fotografias`. Este módulo no
cambió en la versión 0.2.

## Limitaciones y siguiente paso

- La API todavía no tiene autenticación: cualquiera con acceso al servidor
  puede modificar las tareas. Por eso se ejecuta solo en `localhost`.
- Los recuerdos aún no están en la base de datos. Llevarlos a MySQL exigiría
  guardar las fotos en el servidor (por ejemplo, con `multer`).
- Los integrantes siguen fijos (Stiven y Ana) en el formulario.
