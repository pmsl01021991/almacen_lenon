import { auth } from "./firebase-config.js";
import {
    signInWithEmailAndPassword,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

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

    // El usuario se vincula internamente con Firebase Authentication.
    const correoInterno =
        `${usuario.toLowerCase()}@almacen-lenon.firebaseapp.com`;

    try {
        boton.disabled = true;
        boton.textContent = "Verificando...";

        await signInWithEmailAndPassword(
            auth,
            correoInterno,
            contrasena
        );

        window.location.href = "index.html";

    } catch (error) {
        mensaje.textContent = "Usuario o contraseña incorrectos.";
        mensaje.style.color = "red";

    } finally {
        boton.disabled = false;
        boton.textContent = "Iniciar sesión";
    }
});
