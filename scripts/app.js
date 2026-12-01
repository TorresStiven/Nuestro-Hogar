
// NUESTRO HOGAR - APLICACIÓN PRINCIPAL

document.addEventListener("DOMContentLoaded", () => {

    // Estos elementos existen en Inicio; otras páginas pueden usar este archivo sin ellos.
    const dateElement = document.getElementById("current-date");
    const pendingTasksCount = document.getElementById("pending-tasks-count");
    const pendingTasksDescription = document.getElementById(
        "pending-tasks-description"
    );

    // La fecha se presenta en español para que el inicio se sienta más personalizado.
    const today = new Date();

    const formattedDate = new Intl.DateTimeFormat("es-CO", {
        weekday: "long",
        day: "numeric",
        month: "long"
    }).format(today);

    // Mostrar la fecha en pantalla.
    if (dateElement) {
        dateElement.textContent = formattedDate.toUpperCase();
    }

    // El resumen de Inicio pide las tareas a la API, la misma fuente que usa Convivencia.
    async function loadPendingSummary() {
        try {
            const tasks = await window.NuestroHogarApi.getTasks();

            if (!Array.isArray(tasks)) {
                throw new Error("El servidor no devolvió una lista de tareas.");
            }

            const pendingCount = tasks.filter(task => task && task.completed === false).length;

            pendingTasksCount.textContent = pendingCount;
            pendingTasksDescription.textContent =
                pendingCount === 1
                    ? "Tarea pendiente en Convivencia"
                    : "Tareas pendientes en Convivencia";
        } catch (error) {
            // Mostramos un estado claro en vez de dejar un número de ejemplo como si fuera real.
            console.error("No se pudieron cargar las tareas del inicio:", error);
            pendingTasksCount.textContent = "—";
            pendingTasksDescription.textContent = "Inicia el servidor para ver las tareas";
        }
    }

    if (pendingTasksCount && pendingTasksDescription && window.NuestroHogarApi) {
        loadPendingSummary();
    }

});
