/*
   Módulo de convivencia y tareas
   Versión 0.2: las tareas se guardan en MySQL a través de la API (api.js).
*/

document.addEventListener("DOMContentLoaded", () => {

    const api = window.NuestroHogarApi;
    const { showMessage } = window.NuestroHogarMessages;

    // ------------------------------------
    // 1. REFERENCIAS A ELEMENTOS HTML
    // ------------------------------------

    const taskForm = document.getElementById("task-form");
    const taskList = document.getElementById("task-list");
    const taskFilter = document.getElementById("task-filter");
    const formMessage = document.getElementById("task-message");
    const listMessage = document.getElementById("task-list-message");
    const submitButton = taskForm.querySelector('button[type="submit"]');

    const pendingCount = document.getElementById("pending-count");
    const completedCount = document.getElementById("completed-count");
    const totalPoints = document.getElementById("total-points");

    const stivenPoints = document.getElementById("stiven-points");
    const anaPoints = document.getElementById("ana-points");

    const taskListDescription = document.getElementById(
        "task-list-description"
    );

    // ------------------------------------
    // 2. DATOS DESDE EL SERVIDOR
    // ------------------------------------

    // Copia en memoria de lo que hay en MySQL; se actualiza después de cada respuesta.
    let tasks = [];

    // Distingue "no hay tareas" de "no se pudieron cargar" para no confundir al usuario.
    let connectionError = false;

    // Reviso la respuesta del servidor antes de dibujarla, igual que antes con localStorage.
    function isValidTask(task) {
        return task !== null &&
            typeof task === "object" &&
            Number.isInteger(task.id) &&
            task.id > 0 &&
            typeof task.title === "string" &&
            task.title.trim().length > 0 &&
            ["Stiven", "Ana"].includes(task.assignee) &&
            Number.isInteger(task.points) &&
            task.points >= 1 &&
            task.points <= 5 &&
            typeof task.date === "string" &&
            typeof task.completed === "boolean";
    }

    async function loadTasks() {

        taskListDescription.textContent = "Cargando actividades...";

        try {
            const serverTasks = await api.getTasks();

            if (!Array.isArray(serverTasks)) {
                throw new Error("El servidor no devolvió una lista de tareas.");
            }

            tasks = serverTasks.filter(isValidTask);
            connectionError = false;

            if (tasks.length !== serverTasks.length) {
                console.warn("Se omitieron tareas con datos inválidos.");
            }

            renderTasks();

        } catch (error) {
            console.error("No se pudieron cargar las tareas:", error);
            tasks = [];
            connectionError = true;
            renderTasks();
            showMessage(listMessage, error.message, "error", 0);
        }
    }

    // ------------------------------------
    // 3. AGREGAR UNA TAREA
    // ------------------------------------

    taskForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const title = document.getElementById("task-title").value.trim();
        const assignee = document.getElementById("task-assignee").value;
        const points = Number(
            document.getElementById("task-points").value
        );
        const date = document.getElementById("task-date").value;

        // Además de los atributos required del HTML, reviso estos valores en JavaScript.
        if (!title) {
            showMessage(formMessage, "Escribe qué tarea debemos hacer.", "error");
            document.getElementById("task-title").focus();
            return;
        }

        if (!["Stiven", "Ana"].includes(assignee)) {
            showMessage(formMessage, "Selecciona quién se encarga.", "error");
            return;
        }

        // Bloqueo el botón para evitar que un doble clic cree la tarea dos veces.
        submitButton.disabled = true;
        submitButton.textContent = "Guardando...";

        try {
            // El ID ya no lo crea el navegador: lo asigna MySQL (AUTO_INCREMENT).
            const savedTask = await api.createTask({ title, assignee, points, date });

            tasks.push(savedTask);
            renderTasks();

            taskForm.reset();
            document.getElementById("task-points").value = "3";

            showMessage(formMessage, `Listo: "${savedTask.title}" quedó a cargo de ${savedTask.assignee}.`, "success");

        } catch (error) {
            console.error("No se pudo guardar la tarea:", error);
            showMessage(formMessage, error.message, "error");

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "+ Agregar tarea";
        }

    });

    // ------------------------------------
    // 4. COMPLETAR UNA TAREA
    // ------------------------------------

    async function toggleTask(taskId, checkbox) {

        const task = tasks.find(item => item.id === taskId);
        if (!task) return;

        checkbox.disabled = true;

        try {
            const updatedTask = await api.setTaskCompleted(taskId, !task.completed);

            // Reemplazo solo la tarea que cambió y conservo las demás.
            tasks = tasks.map(item => item.id === taskId ? updatedTask : item);
            renderTasks();

        } catch (error) {
            console.error("No se pudo actualizar la tarea:", error);
            // Devuelvo la casilla a su estado real porque el cambio no se guardó.
            checkbox.checked = task.completed;
            checkbox.disabled = false;
            showMessage(listMessage, error.message, "error");
        }
    }

    // ------------------------------------
    // 5. ELIMINAR UNA TAREA
    // ------------------------------------

    async function deleteTask(taskId, button) {

        button.disabled = true;

        try {
            await api.deleteTask(taskId);

            tasks = tasks.filter(task => task.id !== taskId);
            renderTasks();
            showMessage(listMessage, "Tarea eliminada.", "info");

        } catch (error) {
            console.error("No se pudo eliminar la tarea:", error);
            button.disabled = false;
            showMessage(listMessage, error.message, "error");
        }
    }

    // ------------------------------------
    // 6. ACTUALIZAR INDICADORES
    // ------------------------------------

    function updateStatistics() {

        const pending = tasks.filter(task => !task.completed);
        const completed = tasks.filter(task => task.completed);

        // Los puntos se asignan al completar la tarea, no al momento de crearla.
        const pointsStiven = completed
            .filter(task => task.assignee === "Stiven")
            .reduce((total, task) => total + task.points, 0);

        const pointsAna = completed
            .filter(task => task.assignee === "Ana")
            .reduce((total, task) => total + task.points, 0);

        pendingCount.textContent = pending.length;
        completedCount.textContent = completed.length;

        totalPoints.textContent = pointsStiven + pointsAna;

        stivenPoints.textContent = `${pointsStiven} puntos`;
        anaPoints.textContent = `${pointsAna} puntos`;

    }

    // ------------------------------------
    // 7. MOSTRAR TAREAS EN PANTALLA
    // ------------------------------------

    function renderTasks() {

        // Se vuelve a dibujar la lista para que los cambios y filtros se reflejen enseguida.
        taskList.innerHTML = "";

        const filter = taskFilter.value;

        const filteredTasks = tasks.filter(task => {

            if (filter === "pending") {
                return !task.completed;
            }

            if (filter === "completed") {
                return task.completed;
            }

            return true;
        });

        taskListDescription.textContent = connectionError
            ? "Sin conexión con el servidor"
            : `${tasks.length} ${tasks.length === 1 ? "actividad registrada" : "actividades registradas"}`;

        if (filteredTasks.length === 0) {

            // Distingo entre una lista sin tareas y un filtro que no encontró resultados.
            const emptyState = document.createElement("div");
            emptyState.className = "empty-state";

            const icon = document.createElement("span");
            const title = document.createElement("h3");
            const description = document.createElement("p");

            if (connectionError) {
                icon.textContent = "🔌";
                title.textContent = "Sin conexión";
                description.textContent = "Cuando el servidor esté disponible, aquí aparecerán nuestras tareas.";
            } else if (tasks.length === 0) {
                icon.textContent = "🏡";
                title.textContent = "Comencemos juntos";
                description.textContent = "Todavía no hay tareas. Agreguemos nuestra primera actividad.";
            } else {
                icon.textContent = "✨";
                title.textContent = "Todo está al día";
                description.textContent = "No hay actividades en esta categoría.";
            }

            emptyState.append(icon, title, description);
            taskList.appendChild(emptyState);

        } else {

            filteredTasks.forEach(task => {

                const article = document.createElement("article");
                article.className = "task-item";

                if (task.completed) {
                    article.classList.add("task-completed");
                }

                // Casilla de finalización.
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.className = "task-check";
                checkbox.checked = task.completed;
                checkbox.setAttribute("aria-label", `Completar tarea: ${task.title}`);

                checkbox.addEventListener("change", () => {
                    toggleTask(task.id, checkbox);
                });

                // Información de la tarea.
                const details = document.createElement("div");
                details.className = "task-details";

                const title = document.createElement("h4");
                title.textContent = task.title;

                const description = document.createElement("p");

                const formattedDate = task.date
                    ? new Date(`${task.date}T12:00:00`).toLocaleDateString("es-CO")
                    : "Sin fecha límite";

                description.textContent =
                    `${task.assignee} · ${formattedDate}`;

                details.append(title, description);

                // Puntos.
                const points = document.createElement("span");
                points.className = "task-points";
                points.textContent = `⭐ ${task.points}`;

                // Botón eliminar.
                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "task-delete";
                deleteButton.textContent = "×";
                deleteButton.setAttribute("aria-label", `Eliminar tarea: ${task.title}`);

                deleteButton.addEventListener("click", () => {
                    deleteTask(task.id, deleteButton);
                });

                article.append(
                    checkbox,
                    details,
                    points,
                    deleteButton
                );

                taskList.appendChild(article);

            });
        }

        updateStatistics();
    }

    // ------------------------------------
    // 8. FILTRAR ACTIVIDADES
    // ------------------------------------

    taskFilter.addEventListener("change", renderTasks);

    // ------------------------------------
    // 9. INICIAR EL MÓDULO
    // ------------------------------------

    loadTasks();

});
