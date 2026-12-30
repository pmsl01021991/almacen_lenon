
import { auth } from "./firebase-config.js";

const API_URL = "https://almacen-seguridad.micanalxiexie.workers.dev";
const CLAVE_SESION = "token_sesion_biometrica";

export class SesionSeguridadService {

    guardarToken(token) {
        if (!token || typeof token !== "string") {
            throw new Error("No se recibió un token de seguridad válido.");
        }

        sessionStorage.setItem(CLAVE_SESION, token);
    }

    obtenerToken() {
        return sessionStorage.getItem(CLAVE_SESION);
    }

    limpiarSesion() {
        sessionStorage.removeItem(CLAVE_SESION);
        sessionStorage.removeItem("seguridad_verificada");
    }

    async enviarSolicitud(endpoint) {
        const usuario = auth.currentUser;
        const accessToken = this.obtenerToken();

        if (!usuario) {
            throw new Error("No existe una sesión autenticada.");
        }

        if (!accessToken) {
            throw new Error("No existe una autorización biométrica.");
        }

        const firebaseToken = await usuario.getIdToken(true);

        const respuesta = await fetch(`${API_URL}${endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${firebaseToken}`
            },
            body: JSON.stringify({ accessToken })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.message || "No se pudo validar la sesión de seguridad."
            );
        }

        return resultado;
    }

    async verificarSesion() {
        return await this.enviarSolicitud("/api/admin/session/verify");
    }

    async revocarSesion() {
        return await this.enviarSolicitud("/api/admin/session/revoke");
    }
}

export const sesionSeguridad = new SesionSeguridadService();
