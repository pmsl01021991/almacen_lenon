
const { app, BrowserWindow, session, ipcMain } = require("electron");
const path = require("path");
const os = require("os");
const fs = require("fs");
const { spawn } = require("child_process");
const crypto = require("crypto");

const URL_AUTORIZADA = "https://almacen-lenon.web.app";
const CARPETA_WHISPER = app.isPackaged
    ? path.join(process.resourcesPath, "whisper")
    : path.join(__dirname, "whisper");

function crearVentana() {
    const ventana = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1100,
        minHeight: 700,
        title: "MEGA ESTRUCTURAS",
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    ventana.loadURL(`${URL_AUTORIZADA}/login.html`);
}

function configurarPermisos() {
    const sesion = session.defaultSession;

    sesion.setPermissionRequestHandler((webContents, permission, callback) => {
        const origen = webContents.getURL();

        callback(
            origen.startsWith(URL_AUTORIZADA) &&
            ["media", "audioCapture", "videoCapture"].includes(permission)
        );
    });

    sesion.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
        return (
            requestingOrigin.startsWith(URL_AUTORIZADA) &&
            ["media", "audioCapture", "videoCapture"].includes(permission)
        );
    });
}

ipcMain.handle("whisper:transcribir", async (event, audioBytes) => {
    const origen = event.senderFrame?.url || "";

    if (!origen.startsWith(URL_AUTORIZADA)) {
        throw new Error("Origen no autorizado.");
    }

    if (!(audioBytes instanceof Uint8Array) || audioBytes.length < 100) {
        throw new Error("El audio recibido no es válido.");
    }

    const ejecutable = path.join(CARPETA_WHISPER, "whisper-cli.exe");
    const modelo = path.join(CARPETA_WHISPER, "ggml-small.bin");

    if (!fs.existsSync(ejecutable) || !fs.existsSync(modelo)) {
        throw new Error("No se encontraron los archivos de Whisper.");
    }

    const identificador = crypto.randomUUID();
    const archivoAudio = path.join(os.tmpdir(), `whisper-${identificador}.wav`);
    const archivoTexto = path.join(os.tmpdir(), `whisper-${identificador}.txt`);

    try {
        await fs.promises.writeFile(archivoAudio, Buffer.from(audioBytes));

        const transcripcion = await new Promise((resolve, reject) => {
            const proceso = spawn(ejecutable, [
                "-m", modelo,
                "-f", archivoAudio,
                "-l", "es",
                "-otxt",
                "-of", path.join(os.tmpdir(), `whisper-${identificador}`),
                "-np",
                "-t", "4"
            ], {
                cwd: CARPETA_WHISPER,
                windowsHide: true
            });

            let errorProceso = "";

            proceso.stderr.on("data", datos => {
                errorProceso += datos.toString();
            });

            proceso.on("error", reject);

            proceso.on("close", async codigo => {
                if (codigo !== 0) {
                    reject(new Error(errorProceso || "Whisper no pudo procesar el audio."));
                    return;
                }

                try {
                    const texto = await fs.promises.readFile(archivoTexto, "utf8");
                    resolve(texto.trim());
                } catch (error) {
                    reject(new Error("No se pudo leer la transcripción de Whisper."));
                }
            });
        });

        return transcripcion;
    } finally {
        await fs.promises.rm(archivoAudio, { force: true });
        await fs.promises.rm(archivoTexto, { force: true });
    }
});

app.whenReady().then(() => {
    configurarPermisos();
    crearVentana();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            crearVentana();
        }
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
