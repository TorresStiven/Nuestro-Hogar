# Manual de uso

Esta guía explica cómo abrir y utilizar la versión actual de Nuestro Hogar.

## 1. Abrir la aplicación

Desde la versión 0.2, Convivencia guarda las tareas en MySQL, así que primero
hay que encender la base de datos y el servidor.

1. Inicia MySQL (por ejemplo, el botón **Start** de MySQL en XAMPP).
2. La primera vez, crea la base de datos ejecutando
   `database/nuestro_hogar.sql` desde la pestaña **SQL** de phpMyAdmin.
3. La primera vez, copia `server/.env.example` como `server/.env` y escribe tu
   usuario y contraseña de MySQL.
4. En una terminal, dentro de la carpeta `server`, ejecuta `npm install` (solo
   la primera vez) y luego `npm start`.
5. Abre **http://localhost:3000** en el navegador.
6. Usa el menú superior para entrar a **Inicio**, **Convivencia** o **Instantes**.

Si abres `index.html` con doble clic, Convivencia mostrará un aviso pidiendo
abrir la aplicación desde `http://localhost:3000`.

## 2. Inicio

La portada presenta el proyecto y contiene accesos directos a los módulos. El
contador de tareas pendientes se calcula con las tareas guardadas en la base
de datos. Compras y fechas especiales aparecen como módulos en preparación;
todavía no se pueden administrar desde la aplicación.

## 3. Organizar tareas en Convivencia

### Crear una tarea

1. Abre **Convivencia** desde el menú.
2. Escribe el nombre de la actividad.
3. Elige a la persona responsable.
4. Selecciona el esfuerzo de la tarea, de 1 a 5 puntos.
5. Si lo necesitas, elige una fecha límite.
6. Pulsa **Agregar tarea**.

La fecha límite es opcional. El título, responsable y nivel de esfuerzo son
necesarios para registrar la tarea.

### Consultar y actualizar tareas

- Usa el filtro de la lista para mostrar todas, solo pendientes o solo
  completadas.
- Marca la casilla de una tarea para cambiar su estado.
- El resumen y los puntos se actualizan automáticamente. Los puntos se cuentan
  cuando la tarea está completada.
- Usa el botón **×** de una tarea para eliminarla.

Los puntos representan el esfuerzo registrado y no una competencia entre las
personas del hogar.

## 4. Guardar recuerdos en Instantes

### Crear un recuerdo

1. Abre **Instantes** desde el menú.
2. Selecciona una fotografía JPG, PNG o WEBP de hasta 8 MB.
3. Revisa la vista previa; puedes quitar la imagen y seleccionar otra.
4. Escribe un título y confirma la fecha. La descripción es opcional.
5. Pulsa **Guardar recuerdo**.

El recuerdo se agrega al álbum y aumenta el contador. Si el navegador no puede
recuperar una fotografía guardada, la tarjeta del recuerdo permanece visible
con un aviso.

### Eliminar un recuerdo

Pulsa **Eliminar recuerdo** en la tarjeta correspondiente y confirma la acción.
Se eliminarán tanto los datos del recuerdo como su fotografía asociada.

## 5. Almacenamiento y privacidad

Las tareas se guardan en la base de datos MySQL `nuestro_hogar`, en el equipo
donde corre el servidor; se conservan aunque cambies de navegador.

Los datos de los recuerdos se guardan en `localStorage` y las fotos en
IndexedDB. Esa información pertenece al navegador y dispositivo actuales: si
limpias los datos del sitio, puedes perderla. Todavía no hay cuentas de usuario.

## 6. Si algo no funciona

- Si una tarea no aparece, revisa el filtro seleccionado.
- Si Convivencia dice que no hay conexión, revisa que MySQL y `npm start` estén
  encendidos. En `http://localhost:3000/api/salud` puedes comprobar la
  conexión con la base de datos.
- Si no se guarda un recuerdo, comprueba el formato y que la fotografía no
  supere 8 MB; también revisa que el título y la fecha estén completos.
- Si no carga el álbum, abre la aplicación mediante un servidor local y revisa
  la consola del navegador para ver el error.
- Las imágenes del README incluyen tanto capturas de la aplicación como un
  mockup claramente identificado; este último es solo una referencia visual.
