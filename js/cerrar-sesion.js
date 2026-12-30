
import { auth } from "./firebase-config.js";

import {
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import {
    confirmarAccion,
    notificarError
} from "./notificaciones.js";

import { sesionSeguridad } from "./sesion-seguridad.js";

const boton = document.getElementById("btnCerrarSesion");

if (boton) {
    boton.addEventListener("click", async () => {

        const confirmado = await confirmarAccion(
            "¿Estás seguro de que deseas cerrar sesión?"
        );

        if (!confirmado) return;

        boton.disabled = true;

        try {
            // REVOCAR AUTORIZACIÓN BIOMÉTRICA
            if (auth.currentUser && sesionSeguridad.obtenerToken()) {
                try {
                    await sesionSeguridad.revocarSesion();
                } catch (error) {
                    console.error(
                        "No se pudo revocar el token biométrico:",
                        error
                    );
                }
            }

            // LIMPIAR DATOS DE SEGURIDAD
            sesionSeguridad.limpiarSesion();

            // CERRAR SESIÓN FIREBASE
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
