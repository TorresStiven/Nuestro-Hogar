/*
   Mensajes dentro de la página
   ----------------------------
   Reemplaza a alert(): el mensaje aparece junto al formulario, no bloquea la
   página y, gracias a aria-live en el HTML, los lectores de pantalla lo leen.
*/

(function () {

    const timers = new WeakMap();

    // type puede ser "success", "error" o "info".
    function showMessage(element, text, type = "info", duration = 5000) {

        if (!element) return;

        clearTimeout(timers.get(element));

        // textContent evita interpretar el mensaje como HTML.
        element.textContent = text;
        element.className = `form-message form-message--${type}`;

        if (duration > 0) {
            timers.set(element, setTimeout(() => clearMessage(element), duration));
        }
    }

    function clearMessage(element) {
        if (!element) return;
        element.textContent = "";
        element.className = "form-message";
    }

    window.NuestroHogarMessages = { showMessage, clearMessage };

})();
