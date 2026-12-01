# Funcionalidades

Este documento describe qué está implementado en la versión 0.2 y qué sigue
siendo una idea futura.

## Inicio

- Muestra una bienvenida y la fecha actual.
- Incluye navegación y accesos a Convivencia e Instantes.
- Calcula el número de tareas pendientes consultando la API.
- Identifica compras y fechas especiales como módulos en preparación; todavía
  no registra datos para ellos.

## Convivencia

- Crear una tarea con título, responsable y nivel de esfuerzo.
- Añadir una fecha límite opcional.
- Marcar tareas como pendientes o completadas.
- Filtrar la lista por todas, pendientes o completadas.
- Eliminar tareas.
- Consultar contadores de tareas y puntos obtenidos por cada integrante.
- Guardar, actualizar y eliminar tareas en MySQL mediante la API REST.
- Validar los datos en el navegador y otra vez en el servidor.
- Mostrar mensajes de confirmación o error dentro de la página (`aria-live`).
- Avisar cuando el servidor o la base de datos no están disponibles.

Los puntos se suman únicamente por tareas completadas. Representan el esfuerzo
registrado y no deben interpretarse como una competencia.

## Nuestros Instantes

- Seleccionar una imagen JPG, PNG o WEBP de hasta 8 MB.
- Ver una vista previa y quitar la fotografía seleccionada.
- Crear un recuerdo con título, fecha y descripción opcional.
- Ver los recuerdos guardados en una galería y consultar su contador.
- Eliminar un recuerdo junto con su fotografía asociada.
- Guardar metadatos en `localStorage` y fotografías en IndexedDB.
- Mostrar un marcador si la fotografía de un recuerdo no está disponible.
- Mostrar los avisos del formulario dentro de la página en lugar de `alert()`.
- Validar los datos recuperados antes de utilizarlos.

## Datos y limitaciones

- Las tareas quedan en MySQL, en el equipo donde corre el servidor.
- Los recuerdos siguen en el navegador y dispositivo actuales; limpiar los
  datos del navegador puede eliminarlos.
- No hay inicio de sesión ni publicación en internet todavía.
- Compras, inventario, finanzas, recetas, calendario y metas todavía no están
  implementados.
- La ruleta de tareas es una idea futura y aún no tiene interacción.

## Ideas futuras

La prioridad de estas ideas dependerá de los objetivos del proyecto:

- Lista de compras e inventario del hogar.
- Calendario de eventos y fechas importantes.
- Ruleta o distribución equilibrada de responsabilidades.
- Gastos, presupuestos y metas de ahorro.
- Recetas y planificación de comidas.
- Cuentas, hogares compartidos y sincronización.
- Notificaciones o aplicación web progresiva.
