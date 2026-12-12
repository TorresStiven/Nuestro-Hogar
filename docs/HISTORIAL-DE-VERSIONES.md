# Historial de versiones

## 0.1 — Prototipo funcional (2026-11-08)

Primera versión del proyecto para validar la idea y aplicar conocimientos de
desarrollo web.

- Se creó la portada con navegación compartida y diseño adaptable.
- Se agregó Convivencia para crear, asignar, completar, filtrar y eliminar
  tareas, con indicadores de esfuerzo.
- Se agregó Nuestros Instantes para guardar recuerdos y fotografías en el
  navegador.
- Se incorporó persistencia con `localStorage` e IndexedDB.
- Se añadieron validaciones básicas de los datos guardados y estados de respaldo
  para fotos no disponibles.
- Se documentaron la visión, arquitectura y funcionalidades.

### Pendiente para siguientes versiones

- Módulo de compras e inventario.
- Fechas especiales con datos reales.
- Ruleta de responsabilidades.
- Sincronización entre dispositivos y respaldo remoto.
- Pruebas automatizadas y publicación web.

Las fechas de este historial identifican entregas del proyecto, no garantizan
que cada funcionalidad se haya desarrollado en un solo día.

## 0.1.1 — Fotografía en la portada (2026-11-08)

- Se restauró la fotografía del hogar en la portada.
- Se agregó la imagen de portada al repositorio público.

## 0.2 — Backend con Node.js, Express y MySQL (2026-11-30)

Segunda entrega académica: el módulo Convivencia pasa a guardar la información
en una base de datos.

- Se creó la base de datos `nuestro_hogar` con las tablas `integrantes` y
  `tareas`, relacionadas mediante una llave foránea.
- Se construyó una API REST con Express (`GET`, `POST`, `PATCH`, `DELETE`) que
  valida los datos y usa consultas parametrizadas.
- `tasks.js` dejó de usar `localStorage` y ahora trabaja con la API mediante
  `fetch()`, a través del nuevo `scripts/api.js`.
- El resumen de Inicio consulta la API.
- Los mensajes `alert()` se reemplazaron por avisos dentro de la página con
  `aria-live` (`scripts/messages.js`).
- Las credenciales de MySQL se manejan con variables de entorno (`.env`).
- Se actualizaron el README, la arquitectura, las funcionalidades y el manual.

## 0.3 — Personalización de la interfaz con CSS (2026-12-12)

Tercera entrega académica: se organiza y amplía la hoja de estilos.

- La hoja de estilos pasa a llamarse `styles/styles.css`, como pide el taller,
  y se actualizaron los enlaces de las tres páginas.
- Nueva sección "Base del taller" con los estilos del anexo (formulario,
  etiquetas, campos, botón de envío con `:hover`, mensajes y título)
  adaptados a la paleta del proyecto. Se quitaron las reglas repetidas.
- Nuevas mejoras de usabilidad y accesibilidad: foco visible con teclado
  (`:focus-visible`), campos inválidos marcados con `:user-invalid`, asterisco
  automático en campos obligatorios con `:has()`, color de selección,
  `text-wrap: balance` en los títulos, respeto a `prefers-reduced-motion` y
  campos de 16 px en celulares para evitar el zoom automático de iOS.
- La página Nuestros Instantes usa ahora la misma tipografía de títulos que el
  resto de la aplicación.
