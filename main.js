
const { app, BrowserWindow } = require("electron");
const path = require("path");

function crearVentana() {

    const ventana = new BrowserWindow({

        width: 1400,
        height: 900,

        minWidth: 1100,
        minHeight: 700,

        title: "MEGA ESTRUCTURAS",

        autoHideMenuBar: true,

        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false
        }

    });

    ventana.loadURL("https://almacen-lenon.web.app/login.html");

}

app.whenReady().then(() => {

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
