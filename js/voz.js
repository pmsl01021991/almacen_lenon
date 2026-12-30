
import { auth } from "./firebase-config.js";

const API_URL = "https://almacen-seguridad.micanalxiexie.workers.dev";

export class ReconocimientoVozService {

    async obtenerToken() {
        const usuario = auth.currentUser;

        if (!usuario) {
            throw new Error("No existe una sesión autenticada.");
        }

        return await usuario.getIdToken(true);
    }

    async enviarSolicitud(endpoint, datos) {
        const token = await this.obtenerToken();

        const respuesta = await fetch(`${API_URL}${endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        return resultado;
    }

    async escucharFrase() {

        // ELECTRON: utilizar Whisper local
        if (window.whisper?.transcribir) {
            return await this.escucharConWhisper();
        }

        // NAVEGADOR: utilizar SpeechRecognition
        return await this.escucharConSpeechRecognition();
    }

    async escucharConWhisper() {
        let stream;

        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            const audioContext = new AudioContext({
                sampleRate: 16000
            });

            const fuente = audioContext.createMediaStreamSource(stream);
            const procesador = audioContext.createScriptProcessor(4096, 1, 1);

            const muestras = [];
            let grabando = true;

            fuente.connect(procesador);
            procesador.connect(audioContext.destination);

            procesador.onaudioprocess = (evento) => {
                if (!grabando) return;

                const entrada = evento.inputBuffer.getChannelData(0);
                muestras.push(new Float32Array(entrada));
            };

            console.log("Whisper: escuchando...");

            await new Promise(resolve => setTimeout(resolve, 7000));

            grabando = false;

            procesador.disconnect();
            fuente.disconnect();

            const totalMuestras = muestras.reduce(
                (total, bloque) => total + bloque.length,
                0
            );

            const audio = new Float32Array(totalMuestras);

            let posicion = 0;

            for (const bloque of muestras) {
                audio.set(bloque, posicion);
                posicion += bloque.length;
            }

            const wav = this.convertirAWav(audio, 16000);

            await audioContext.close();

            const texto = await window.whisper.transcribir(wav);

            if (!texto || !texto.trim()) {
                return {
                    success: false,
                    texto: "",
                    message: "No se detectó ninguna frase. Inténtalo nuevamente."
                };
            }

            console.log("Whisper reconoció:", texto);

            return {
                success: true,
                texto: texto.trim(),
                message: "Frase reconocida mediante Whisper."
            };

        } catch (error) {
            console.error("Error con Whisper:", error);

            return {
                success: false,
                texto: "",
                message: error.message || "No se pudo reconocer la voz."
            };

        } finally {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        }
    }

    convertirAWav(audio, sampleRate) {
        const buffer = new ArrayBuffer(44 + audio.length * 2);
        const vista = new DataView(buffer);

        const escribirTexto = (offset, texto) => {
            for (let i = 0; i < texto.length; i++) {
                vista.setUint8(offset + i, texto.charCodeAt(i));
            }
        };

        escribirTexto(0, "RIFF");
        vista.setUint32(4, 36 + audio.length * 2, true);
        escribirTexto(8, "WAVE");
        escribirTexto(12, "fmt ");
        vista.setUint32(16, 16, true);
        vista.setUint16(20, 1, true);
        vista.setUint16(22, 1, true);
        vista.setUint32(24, sampleRate, true);
        vista.setUint32(28, sampleRate * 2, true);
        vista.setUint16(32, 2, true);
        vista.setUint16(34, 16, true);
        escribirTexto(36, "data");
        vista.setUint32(40, audio.length * 2, true);

        for (let i = 0; i < audio.length; i++) {
            const muestra = Math.max(-1, Math.min(1, audio[i]));

            vista.setInt16(
                44 + i * 2,
                muestra < 0 ? muestra * 32768 : muestra * 32767,
                true
            );
        }

        return new Uint8Array(buffer);
    }

    escucharConSpeechRecognition() {
        return new Promise((resolve) => {

            const SpeechRecognition =
                window.SpeechRecognition ||
                window.webkitSpeechRecognition;

            if (!SpeechRecognition) {
                resolve({
                    success: false,
                    texto: "",
                    message: "Este navegador no admite reconocimiento de voz."
                });
                return;
            }

            const reconocimiento = new SpeechRecognition();

            reconocimiento.lang = "es-PE";
            reconocimiento.continuous = false;
            reconocimiento.interimResults = false;
            reconocimiento.maxAlternatives = 1;

            let finalizado = false;

            const terminar = (resultado) => {
                if (finalizado) return;

                finalizado = true;
                resolve(resultado);
            };

            reconocimiento.onstart = () => {
                console.log("Reconocimiento de voz iniciado.");
            };

            reconocimiento.onresult = (evento) => {
                const texto = evento.results[0][0].transcript.trim();

                if (!texto) return;

                terminar({
                    success: true,
                    texto,
                    message: "Frase reconocida."
                });
            };

            reconocimiento.onerror = (evento) => {
                console.error("Error de reconocimiento:", evento.error);

                const mensajes = {
                    "not-allowed": "No se permitió el acceso al micrófono.",
                    "service-not-allowed": "El servicio de reconocimiento está bloqueado.",
                    "audio-capture": "No se pudo acceder al micrófono.",
                    "no-speech": "No se detectó ninguna voz.",
                    "network": "Error de conexión con el servicio de reconocimiento de voz.",
                    "aborted": "El reconocimiento fue interrumpido."
                };

                terminar({
                    success: false,
                    texto: "",
                    message: mensajes[evento.error] ||
                        `Error de reconocimiento: ${evento.error}`
                });
            };

            reconocimiento.onend = () => {
                terminar({
                    success: false,
                    texto: "",
                    message: "No se detectó ninguna frase. Inténtalo nuevamente."
                });
            };

            try {
                reconocimiento.start();
            } catch (error) {
                terminar({
                    success: false,
                    texto: "",
                    message: "No se pudo iniciar el reconocimiento de voz."
                });
            }
        });
    }

    async registrarFrase(frase) {
        return await this.enviarSolicitud(
            "/api/admin/voice/register",
            { frase }
        );
    }

    async verificarFrase(frase) {
        return await this.enviarSolicitud(
            "/api/admin/voice/verify",
            { frase }
        );
    }
}
