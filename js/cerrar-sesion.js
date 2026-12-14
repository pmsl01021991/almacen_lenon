
import { auth } from "./firebase-config.js";
import { signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import {
    confirmarAccion,
    notificarError
} from "./notificaciones.js";

const boton = document.getElementById("btnCerrarSesion");

if (boton) {

    boton.addEventListener("click", async () => {

        const confirmado = await confirmarAccion(
            "¿Estás seguro de que deseas cerrar sesión?"
        );

        if (!confirmado) return;

        try {

            boton.disabled = true;

            await signOut(auth);

            window.location.replace("login.html");

        } catch (error) {

            console.error("Error al cerrar sesión:", error);

            notificarError(
                "No se pudo cerrar la sesión. Inténtalo nuevamente."
            );

            boton.disabled = false;

        }

    });

}
