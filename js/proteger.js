
import { auth } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import { sesionSeguridad } from "./sesion-seguridad.js";

let comprobacionActiva = false;

onAuthStateChanged(auth, async (usuario) => {

    if (comprobacionActiva) return;

    comprobacionActiva = true;

    try {
        if (!usuario) {
            sesionSeguridad.limpiarSesion();
            window.location.replace("login.html");
            return;
        }

        const resultado = await sesionSeguridad.verificarSesion();

        if (!resultado.success || !resultado.autorizado) {
            throw new Error("La autorización biométrica no es válida.");
        }

    } catch (error) {
        console.error("Error al verificar la sesión:", error);

        sesionSeguridad.limpiarSesion();

        if (auth.currentUser) {
            await signOut(auth);
        }

        window.location.replace("login.html");

    } finally {
        comprobacionActiva = false;
    }
});
