
import { auth } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import {
    notificarAdvertencia,
    notificarError
} from "./notificaciones.js";

import { ReconocimientoFacialService } from "./reconocimiento-facial.js";

import {
    verificarRostro,
    iniciarVerificacionVoz,
    accederAlSistema,
    detenerCamara
} from "./login-seguridad.js";

// SERVICIO
const rostroService = new ReconocimientoFacialService();

// ELEMENTOS DEL LOGIN
const formulario = document.getElementById("formLogin");
const mensaje = document.getElementById("mensaje");
const boton = document.getElementById("btnLogin");

let procesoActivo = false;

// LIMPIAR SESIÓN SI NO EXISTE USUARIO
onAuthStateChanged(auth, (usuario) => {
    if (!usuario) {
        sessionStorage.removeItem("seguridad_verificada");
    }
});

// INICIO DE SESIÓN
formulario.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (procesoActivo) return;

    procesoActivo = true;

    const usuario =
        document.getElementById("usuario").value.trim();

    const contrasena =
        document.getElementById("contrasena").value;

    const correoInterno =
        `${usuario.toLowerCase()}@almacen-lenon.firebaseapp.com`;

    try {
        mensaje.textContent = "";

        boton.disabled = true;
        boton.querySelector("span").textContent = "Verificando...";

        // AUTENTICACIÓN FIREBASE
        await signInWithEmailAndPassword(
            auth,
            correoInterno,
            contrasena
        );

        // AUTORIZAR ADMINISTRADOR EN WORKER
        const autorizacion =
            await rostroService.verificarAdministrador();

        if (
            !autorizacion.success ||
            !autorizacion.autorizado
        ) {
            throw new Error(
                "La cuenta no está autorizada para ingresar."
            );
        }

        formulario.hidden = true;

        // INICIAR SEGURIDAD BIOMÉTRICA
        const seguridadAdmin =
            document.getElementById("seguridadAdmin");

        seguridadAdmin.hidden = false;

        // PRIMER FACTOR: RECONOCIMIENTO FACIAL
        const rostroCorrecto = await verificarRostro();

        if (rostroCorrecto) {
            accederAlSistema();
            return;
        }

        // SEGUNDO FACTOR: VERIFICACIÓN POR VOZ
        await iniciarVerificacionVoz();

    } catch (error) {
        console.error("Error en inicio de sesión:", error);

        detenerCamara();

        sessionStorage.removeItem("seguridad_verificada");

        if (auth.currentUser) {
            await signOut(auth);
        }

        formulario.hidden = false;

        document.getElementById("panelRostro").hidden = true;
        document.getElementById("panelVoz").hidden = true;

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
                error.message ||
                "No se pudo completar la verificación de seguridad."
            );
        }

    } finally {
        procesoActivo = false;

        boton.disabled = false;
        boton.querySelector("span").textContent = "Iniciar sesión";
    }
});
