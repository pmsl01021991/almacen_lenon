
import { auth } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import {
    notificarAdvertencia,
    notificarError
} from "./notificaciones.js";

const formulario = document.getElementById("formLogin");
const mensaje = document.getElementById("mensaje");
const boton = document.getElementById("btnLogin");

onAuthStateChanged(auth, (usuario) => {
    if (usuario) {
        window.location.href = "index.html";
    }
});

formulario.addEventListener("submit", async (e) => {

    e.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const contrasena = document.getElementById("contrasena").value;

    const correoInterno =
        `${usuario.toLowerCase()}@almacen-lenon.firebaseapp.com`;

    try {

        mensaje.textContent = "";

        boton.disabled = true;
        boton.querySelector("span").textContent = "Verificando...";

        await signInWithEmailAndPassword(
            auth,
            correoInterno,
            contrasena
        );

        window.location.href = "index.html";

    } catch (error) {

        console.error("Error al iniciar sesión:", error);

        if (
            error.code === "auth/invalid-credential" ||
            error.code === "auth/user-not-found" ||
            error.code === "auth/wrong-password" ||
            error.code === "auth/invalid-email"
        ) {

            notificarAdvertencia(
                "Usuario o contraseña incorrectos."
            );

        } else {

            notificarError(
                "No se pudo iniciar sesión. Comprueba tu conexión."
            );

        }

    } finally {

        boton.disabled = false;
        boton.querySelector("span").textContent = "Iniciar sesión";

    }

});
