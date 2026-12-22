import { notificarExito, notificarError } from "./notificaciones.js";

export class RegistroDiarioDescargas {

    constructor(registroDiario) {
        this.registroDiario = registroDiario;
        this.tabla = registroDiario.tabla;
    }

    // ABRIR Y CERRAR MENÚ DE DESCARGAS
    configurarDescargas() {

        const boton = document.getElementById("btnDescargar");
        const menu = document.getElementById("menuDescargar");

        boton.addEventListener("click", () => {
            menu.classList.toggle("show");
        });

        document.addEventListener("click", event => {
            if (!event.target.closest(".descargar-container")) {
                menu.classList.remove("show");
            }
        });

        document.getElementById("btnDescargarExcel")
            .addEventListener("click", () => {
                menu.classList.remove("show");
                this.descargarExcel();
            });

        document.getElementById("btnDescargarPDF")
            .addEventListener("click", () => {
                menu.classList.remove("show");
                this.descargarPDF();
            });
    }

    // DESCARGAR EXCEL
    descargarExcel() {

        const filas = [...this.tabla.querySelectorAll("tr")];

        if (!filas.length || this.tabla.querySelector(".empty-message")) {
            notificarError("No hay registros disponibles para descargar.");
            return;
        }

        const encabezados = [
            "Fecha",
            "Día",
            "Hora",
            "Tipo de movimiento",
            "Persona / Empresa",
            "Detalle del registro"
        ];

        const datos = [encabezados];

        filas.forEach(fila => {
            const celdas = [...fila.querySelectorAll("td")].slice(0, 6);
            datos.push(celdas.map(celda => celda.innerText.trim()));
        });

        const hoja = XLSX.utils.aoa_to_sheet(datos);

        hoja["!cols"] = [
            { wch: 15 },
            { wch: 15 },
            { wch: 16 },
            { wch: 25 },
            { wch: 30 },
            { wch: 65 }
        ];

        const libro = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            libro,
            hoja,
            "Registro diario"
        );

        XLSX.writeFile(
            libro,
            "Registro_diario_MEGA_ESTRUCTURAS.xlsx"
        );

        notificarExito("Archivo Excel descargado correctamente.");
    }

    // DESCARGAR PDF
    descargarPDF() {

        const filas = [...this.tabla.querySelectorAll("tr")];

        if (!filas.length || this.tabla.querySelector(".empty-message")) {
            notificarError("No hay registros disponibles para descargar.");
            return;
        }

        const ventana = window.open("", "_blank");

        if (!ventana) {
            notificarError("El navegador bloqueó la ventana de impresión.");
            return;
        }

        const tabla = document.querySelector(".daily-table").cloneNode(true);

        tabla.querySelectorAll("tr").forEach(fila => {
            fila.querySelectorAll("th:last-child, td:last-child")
                .forEach(celda => celda.remove());
        });

        ventana.document.write(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Registro diario - MEGA ESTRUCTURAS</title>

                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 20px;
                        color: #222;
                    }

                    h1 {
                        color: #12345A;
                        font-size: 20px;
                    }

                    p {
                        color: #555;
                        font-size: 12px;
                        margin-bottom: 20px;
                    }

                    table {
                        width: 100%;
                        border-collapse: collapse;
                    }

                    th, td {
                        border: 1px solid #ccc;
                        padding: 7px;
                        font-size: 10px;
                        text-align: left;
                        vertical-align: top;
                    }

                    th {
                        background: #12345A;
                        color: white;
                    }

                    @page {
                        size: landscape;
                        margin: 12mm;
                    }
                </style>
            </head>

            <body>
                <h1>MEGA ESTRUCTURAS - Registro diario</h1>
                <p>Historial de actividades del almacén</p>

                ${tabla.outerHTML}

                <script>
                    window.onload = () => {
                        window.print();
                    };
                <\/script>
            </body>
            </html>
        `);

        ventana.document.close();
    }
}
