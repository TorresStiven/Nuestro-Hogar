/*
   Cliente de la API de Nuestro Hogar
   ----------------------------------
   Reúne en un solo lugar las peticiones fetch() hacia el servidor.
   tasks.js y app.js lo usan sin preocuparse por URLs ni por códigos HTTP.
*/

(function () {

    const API_BASE = "/api";

    // Si la página se abre con doble clic (file://) no existe un servidor que
    // responda a /api, así que lo detecto para dar un mensaje claro.
    const isServedByServer = window.location.protocol.startsWith("http");

    class ApiError extends Error {
        constructor(message, status) {
            super(message);
            this.name = "ApiError";
            this.status = status;
        }
    }

    async function request(path, options = {}) {

        if (!isServedByServer) {
            throw new ApiError(
                "Abre la aplicación desde http://localhost:3000 después de ejecutar npm start.",
                0
            );
        }

        let response;

        try {
            response = await fetch(`${API_BASE}${path}`, {
                headers: { "Content-Type": "application/json" },
                ...options
            });
        } catch (networkError) {
            // fetch solo falla aquí cuando no hay respuesta: servidor apagado o sin red.
            throw new ApiError(
                "No pudimos conectar con el servidor. Revisa que esté encendido.",
                0
            );
        }

        let body = null;

        try {
            body = await response.json();
        } catch {
            body = null;
        }

        // fetch no lanza error con 400 o 500, así que reviso response.ok.
        if (!response.ok || !body || body.success === false) {
            const message = body && body.message
                ? body.message
                : "El servidor no pudo completar la solicitud.";
            throw new ApiError(message, response.status);
        }

        return body;
    }

    window.NuestroHogarApi = {
        ApiError,

        async getTasks() {
            const body = await request("/tareas");
            return body.data;
        },

        async createTask(task) {
            const body = await request("/tareas", {
                method: "POST",
                body: JSON.stringify(task)
            });
            return body.data;
        },

        async setTaskCompleted(id, completed) {
            const body = await request(`/tareas/${encodeURIComponent(id)}`, {
                method: "PATCH",
                body: JSON.stringify({ completed })
            });
            return body.data;
        },

        async deleteTask(id) {
            await request(`/tareas/${encodeURIComponent(id)}`, {
                method: "DELETE"
            });
        }
    };

})();
