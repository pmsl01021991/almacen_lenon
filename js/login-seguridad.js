
import { auth } from "./firebase-config.js";
import { signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import { notificarAdvertencia } from "./notificaciones.js";
import { ReconocimientoFacialService } from "./reconocimiento-facial.js";
import { ReconocimientoVozService } from "./voz.js";
import { sesionSeguridad } from "./sesion-seguridad.js";

// SERVICIOS
const rostroService = new ReconocimientoFacialService();
const vozService = new ReconocimientoVozService();

// ESTADO
let modoVoz = null;
let operacionVozActiva = false;

// ELEMENTOS
const seguridadAdmin = document.getElementById("seguridadAdmin");
const mensajeSeguridad = document.getElementById("mensajeSeguridad");

const panelRostro = document.getElementById("panelRostro");
const videoRostro = document.getElementById("videoRostro");

const panelVoz = document.getElementById("panelVoz");
const mensajeVoz = document.getElementById("mensajeVoz");
const btnEscucharVoz = document.getElementById("btnEscucharVoz");

// MOSTRAR MENSAJE
function mostrarSeguridad(texto) {
    seguridadAdmin.hidden = false;
    mensajeSeguridad.textContent = texto;
}

// VOZ DE JARVIS
function hablar(texto) {
    return new Promise(resolve => {
        if (!("speechSynthesis" in window)) {
            resolve();
            return;
        }

        window.speechSynthesis.cancel();

        const mensaje = new SpeechSynthesisUtterance(texto);

        mensaje.lang = "es-PE";
        mensaje.rate = 0.95;
        mensaje.pitch = 1;
        mensaje.volume = 1;

        const seleccionarVoz = () => {
            const voces = window.speechSynthesis.getVoices();

            const vozEspanol =
                voces.find(voz =>
                    voz.lang.toLowerCase().startsWith("es-pe")
                ) ||
                voces.find(voz =>
                    voz.lang.toLowerCase().startsWith("es")
                );

            if (vozEspanol) {
                mensaje.voice = vozEspanol;
            }
        };

        seleccionarVoz();

        mensaje.onend = () => resolve();
        mensaje.onerror = () => resolve();

        window.speechSynthesis.speak(mensaje);
    });
}

// DETENER CÁMARA
function detenerCamara() {
    rostroService.detenerCamara();
}

// CAPTURAR ROSTRO
async function capturarRostro() {
    for (let intento = 0; intento < 10; intento++) {
        const descriptor =
            await rostroService.obtenerDescriptor(videoRostro);

        if (descriptor) return descriptor;

        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return null;
}

// RECONOCIMIENTO FACIAL
async function verificarRostro() {
    panelRostro.hidden = false;
    panelVoz.hidden = true;

    mostrarSeguridad("Iniciando reconocimiento facial...");

    try {
        await hablar(
            "Hola administrador. Vamos a verificar tu identidad. Por favor, mira directamente hacia la cámara."
        );

        await rostroService.cargarModelos();
        await rostroService.iniciarCamara(videoRostro);

        mostrarSeguridad("Coloca tu rostro frente a la cámara.");

        const descriptor = await capturarRostro();

        if (!descriptor) {
            mostrarSeguridad(
                "No se detectó el rostro. Activando seguridad por voz..."
            );

            return false;
        }

        const resultado =
            await rostroService.verificarRostro(descriptor);

        // PRIMER REGISTRO DEL ROSTRO
        if (
            resultado.message === "No existe un rostro registrado." &&
            resultado.success === false
        ) {
            mostrarSeguridad("Registrando rostro del administrador...");

            const registro =
                await rostroService.registrarRostro(descriptor);

            if (!registro.success || !registro.accessToken) {
                throw new Error(
                    registro.message ||
                    "No se recibió la autorización biométrica."
                );
            }

            sesionSeguridad.guardarToken(registro.accessToken);

            mostrarSeguridad("Rostro registrado correctamente.");

            return true;
        }

        // ROSTRO RECONOCIDO
        if (resultado.success && resultado.autorizado) {
            if (!resultado.accessToken) {
                throw new Error(
                    "No se recibió la autorización biométrica."
                );
            }

            sesionSeguridad.guardarToken(resultado.accessToken);

            mostrarSeguridad("Reconocimiento facial correcto.");

            return true;
        }

        // ROSTRO DIFERENTE
        mostrarSeguridad(
            "El rostro no coincide. Activando seguridad por voz..."
        );

        return false;

    } finally {
        detenerCamara();
    }
}

// COMPROBAR SI EXISTE UNA FRASE REGISTRADA
async function iniciarVerificacionVoz() {
    panelRostro.hidden = true;
    panelVoz.hidden = false;

    // Ya no se necesita pulsar el botón.
    btnEscucharVoz.hidden = true;
    btnEscucharVoz.disabled = true;

    mostrarSeguridad("Preparando verificación por voz...");

    const resultado = await vozService.verificarFrase("");

    if (resultado.message === "No existe una frase registrada.") {
        modoVoz = "registrar";

        mensajeVoz.textContent =
            "Preparando registro de tu frase de seguridad.";

        mostrarSeguridad("Configuración inicial de seguridad por voz.");

        ejecutarVerificacionAutomatica();

        return;
    }

    if (resultado.message === "La frase enviada no es válida.") {
        modoVoz = "verificar";

        mensajeVoz.textContent =
            "Esperando tu frase de seguridad.";

        mostrarSeguridad("Verificación de identidad por voz.");

        ejecutarVerificacionAutomatica();

        return;
    }

    throw new Error(
        resultado.message ||
        "No se pudo consultar la seguridad por voz."
    );
}

// CAPTURAR VOZ
async function escucharVoz() {
    const resultado = await vozService.escucharFrase();

    if (!resultado.success) {
        mensajeVoz.textContent = resultado.message;
        return null;
    }

    return resultado.texto;
}

// BLOQUEAR ACCESO
async function bloquearAcceso(texto) {
    detenerCamara();

    sesionSeguridad.limpiarSesion();

    modoVoz = null;

    panelRostro.hidden = true;
    panelVoz.hidden = true;

    await signOut(auth);

    mostrarSeguridad(texto);
    notificarAdvertencia(texto);

    document.getElementById("formLogin").hidden = false;

    const botonLogin = document.getElementById("btnLogin");

    botonLogin.disabled = false;
    botonLogin.querySelector("span").textContent = "Iniciar sesión";
}

// ACCESO AL SISTEMA
function accederAlSistema() {
    modoVoz = null;

    sessionStorage.setItem("seguridad_verificada", "true");

    detenerCamara();

    window.location.replace("index.html");
}

// VERIFICACIÓN AUTOMÁTICA POR VOZ
async function ejecutarVerificacionAutomatica() {
    if (operacionVozActiva || !auth.currentUser) return;

    operacionVozActiva = true;

    try {
        while (modoVoz && auth.currentUser) {

            // JARVIS anuncia que comenzará a escuchar.
            mensajeVoz.textContent = "Preparando micrófono...";

            await hablar(
                modoVoz === "registrar"
                    ? "No tienes una frase de seguridad registrada. Por favor, pronuncia la frase que deseas utilizar."
                    : "Por favor, pronuncia tu frase de seguridad."
            );

            mensajeVoz.textContent = "Escuchando...";

            // ESCUCHA AUTOMÁTICA CON WHISPER O SPEECH RECOGNITION
            const frase = await escucharVoz();

            if (!frase) {
                mostrarSeguridad("Esperando nuevamente tu frase de seguridad...");

                await new Promise(resolve => setTimeout(resolve, 800));
                continue;
            }

            // REGISTRAR FRASE
            if (modoVoz === "registrar") {

                if (frase.length < 8 || frase.length > 120) {
                    mensajeVoz.textContent =
                        "La frase debe tener entre 8 y 120 caracteres.";

                    await hablar(
                        "La frase debe tener entre 8 y 120 caracteres. Inténtalo nuevamente."
                    );

                    continue;
                }

                mensajeVoz.textContent = "Registrando frase de seguridad...";

                const registro = await vozService.registrarFrase(frase);

                if (!registro.success) {
                    throw new Error(
                        registro.message ||
                        "No se pudo registrar la frase."
                    );
                }

                modoVoz = "verificar";

                mensajeVoz.textContent =
                    "Frase registrada. Ahora debes repetirla.";

                mostrarSeguridad("Frase registrada correctamente.");

                await hablar(
                    "Tu frase de seguridad ha sido registrada. Ahora repítela para confirmar tu identidad."
                );

                continue;
            }

            // VERIFICAR FRASE
            if (modoVoz === "verificar") {
                mensajeVoz.textContent = "Verificando frase de seguridad...";

                const resultado =
                    await vozService.verificarFrase(frase);

                if (resultado.success && resultado.autorizado) {

                    if (!resultado.accessToken) {
                        throw new Error(
                            "No se recibió la autorización biométrica."
                        );
                    }

                    sesionSeguridad.guardarToken(resultado.accessToken);

                    modoVoz = null;

                    mostrarSeguridad("Verificación por voz correcta.");

                    await hablar(
                        "Identidad verificada. Acceso autorizado. Bienvenido administrador."
                    );

                    accederAlSistema();

                    return;
                }

                if (resultado.bloqueado) {
                    await bloquearAcceso(
                        "Has agotado los tres intentos. Acceso denegado."
                    );

                    return;
                }

                mensajeVoz.textContent =
                    resultado.message ||
                    "La frase no coincide. Inténtalo nuevamente.";

                await hablar(
                    "La frase de seguridad no coincide. Vamos a intentarlo nuevamente."
                );
            }
        }

    } catch (error) {
        console.error("Error en verificación automática:", error);

        mensajeVoz.textContent =
            error.message ||
            "No se pudo completar la verificación.";

        mostrarSeguridad("Se produjo un error durante la verificación.");

    } finally {
        operacionVozActiva = false;
    }
}

// MÉTODOS QUE UTILIZARÁ login.js
export {
    verificarRostro,
    iniciarVerificacionVoz,
    accederAlSistema,
    detenerCamara
};

// INICIAR ESCUCHA AUTOMÁTICA AL ENTRAR EN EL PANEL DE VOZ
