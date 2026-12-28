
import * as faceapi from 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.esm.js';

import { auth } from './firebase-config.js';

const API_URL =
    'https://almacen-seguridad.micanalxiexie.workers.dev';

const RUTA_MODELOS = '/assets/models';

export class ReconocimientoFacialService {

    modelosCargados = false;
    stream = null;

    // CARGAR MODELOS FACIALES
    async cargarModelos() {

        if (this.modelosCargados) return;

        await Promise.all([
            faceapi.nets.ssdMobilenetv1.loadFromUri(RUTA_MODELOS),
            faceapi.nets.faceLandmark68Net.loadFromUri(RUTA_MODELOS),
            faceapi.nets.faceRecognitionNet.loadFromUri(RUTA_MODELOS)
        ]);

        this.modelosCargados = true;

        console.log('Modelos faciales cargados correctamente.');
    }

    // ACTIVAR CÁMARA
    async iniciarCamara(video) {

        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error('El navegador no permite acceder a la cámara.');
        }

        this.stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'user',
                width: { ideal: 640 },
                height: { ideal: 480 }
            },
            audio: false
        });

        video.srcObject = this.stream;

        await video.play();

        return this.stream;
    }

    // OBTENER DESCRIPTOR FACIAL
    async obtenerDescriptor(video) {

        await this.cargarModelos();

        if (video.readyState < 2) {
            await new Promise(resolve => {
                video.addEventListener('loadeddata', resolve, {
                    once: true
                });
            });
        }

        if (!video.videoWidth || !video.videoHeight) {
            console.warn('La cámara todavía no entrega imágenes.');
            return null;
        }

        const resultado = await faceapi
            .detectSingleFace(
                video,
                new faceapi.SsdMobilenetv1Options({
                    minConfidence: 0.4
                })
            )
            .withFaceLandmarks()
            .withFaceDescriptor();

        if (!resultado) {
            console.log('No se detectó ningún rostro.');
            return null;
        }

        console.log('Rostro detectado.');
        console.log('Descriptor:', resultado.descriptor.length);

        return resultado.descriptor;
    }

    // OBTENER TOKEN FIREBASE
    async obtenerToken() {

        const usuario = auth.currentUser;

        if (!usuario) {
            throw new Error('No existe una sesión autenticada.');
        }

        return await usuario.getIdToken(true);
    }

    // COMUNICACIÓN CON CLOUDFLARE
    async enviarSolicitud(endpoint, datos) {

        const token = await this.obtenerToken();

        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await response.json();

        if (!response.ok) {
            console.error('Error del servicio:', resultado);
        }

        return resultado;
    }

    // VERIFICAR CUENTA AUTORIZADA
    async verificarAdministrador() {

        return await this.enviarSolicitud(
            '/api/admin/verify',
            {}
        );
    }

    // REGISTRAR ROSTRO
    async registrarRostro(descriptor) {

        return await this.enviarSolicitud(
            '/api/admin/face/register',
            {
                descriptor: Array.from(descriptor)
            }
        );
    }

    // VERIFICAR ROSTRO
    async verificarRostro(descriptor) {

        return await this.enviarSolicitud(
            '/api/admin/face/verify',
            {
                descriptor: Array.from(descriptor)
            }
        );
    }

    // DETENER CÁMARA
    detenerCamara() {

        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
    }
}
