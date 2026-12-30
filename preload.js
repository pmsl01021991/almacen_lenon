const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("whisper", {
    transcribir: (audioBytes) => {
        return ipcRenderer.invoke("whisper:transcribir", audioBytes);
    }
});