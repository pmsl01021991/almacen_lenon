import { RegistroDiarioEdicion } from "./registro-diario-edicion.js";
import { consultarRegistrosFirestore, guardarRegistroFirestore} from "./registro-diario-firebase.js";
import {  RegistroDiarioTabla} from "./registro-diario-tabla.js";
import {  notificarExito,  notificarError} from "./notificaciones.js";

class RegistroDiario {

    constructor() {

        this.registros = [];

        this.tabla = document.getElementById("tablaRegistros");
        this.buscador = document.getElementById("buscarRegistro");
        this.filtroFecha = document.getElementById("filtrarFecha");
        this.filtroTipo = document.getElementById("filtrarTipo");

        this.totalRegistros = document.getElementById("totalRegistros");
        this.fechaInicial = document.getElementById("fechaInicial");
        this.fechaFinal = document.getElementById("fechaFinal");
        this.registrosVisibles = document.getElementById("registrosVisibles");

        this.modal = document.getElementById("modalRegistro");
        this.form = document.getElementById("formRegistro");

        this.vista = new RegistroDiarioTabla(this);

        this.edicion = new RegistroDiarioEdicion(
            this,
            () => this.obtenerRegistros()
        );
    }

    obtenerDia(fecha) {

        const dias = [
            "Domingo", "Lunes", "Martes", "Miércoles",
            "Jueves", "Viernes", "Sábado"
        ];

        const [anio, mes, dia] = fecha.split("-").map(Number);

        return dias[new Date(anio, mes - 1, dia).getDay()];
    }

    // CONSULTAR FIRESTORE
    async obtenerRegistros() {

        try {

            this.registros = await consultarRegistrosFirestore();

            this.vista.mostrarRegistros();

        } catch (error) {

            console.error("Error al obtener registros:", error);

            this.tabla.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-message">
                        Error al conectar con Firestore.
                    </td>
                </tr>
            `;

            notificarError("No se pudieron cargar los registros desde Firestore.");
        }
    }

    // ABRIR MODAL
    abrirModal() {

        this.modal.classList.add("show");

        document.getElementById("nuevaFecha").value =
            new Date().toLocaleDateString("en-CA");
    }

    // CERRAR MODAL
    cerrarModal() {

        this.modal.classList.remove("show");

        this.form.reset();
    }

    // GUARDAR REGISTRO
    async registrarRegistro(event) {

        event.preventDefault();

        const fecha = document.getElementById("nuevaFecha").value;
        const horaValor = document.getElementById("nuevaHora").value;

        const nuevo = {

            fecha,

            dia: this.obtenerDia(fecha),

            hora: horaValor || null,

            tipo_movimiento:
                document.getElementById("nuevoTipo").value.trim(),

            persona_empresa:
                document.getElementById("nuevaPersona").value.trim()
                || "No indicado",

            detalle_registro:
                document.getElementById("nuevoDetalle").value.trim()

        };

        try {

            await guardarRegistroFirestore(nuevo);

            this.cerrarModal();

            await this.obtenerRegistros();

            notificarExito("Registro guardado correctamente.");

        } catch (error) {

            console.error("Error al guardar registro:", error);

            notificarError("No se pudo guardar el registro.");
        }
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

    // EVENTOS
    configurarEventos() {

        this.configurarDescargas();

        document.getElementById("btnNuevoRegistro")
            .addEventListener("click", () => this.abrirModal());

        document.getElementById("btnCerrarModal")
            .addEventListener("click", () => this.cerrarModal());

        document.getElementById("btnCancelar")
            .addEventListener("click", () => this.cerrarModal());

        this.modal.addEventListener("click", event => {

            if (event.target === this.modal) {
                this.cerrarModal();
            }
        });

        this.form.addEventListener("submit", event => {

            if (this.edicion.estaEditando()) {
                this.edicion.guardar(event);
            } else {
                this.registrarRegistro(event);
            }

        });

        this.tabla.addEventListener("click", event => {

            const boton = event.target.closest(".btn-editar-registro");

            if (!boton) return;

            const id = boton.dataset.id;

            this.edicion.abrir(id);

        });

        this.buscador.addEventListener("input", () => {
            this.vista.mostrarRegistros();
        });

        this.filtroFecha.addEventListener("change", () => {
            this.vista.mostrarRegistros();
        });

        this.filtroTipo.addEventListener("change", () => {
            this.vista.mostrarRegistros();
        });

        document.getElementById("btnLimpiarFiltros")
            .addEventListener("click", () => {

                this.buscador.value = "";
                this.filtroFecha.value = "";
                this.filtroTipo.value = "";

                this.vista.mostrarRegistros();
            });
    }

    iniciar() {

        this.configurarEventos();

        this.obtenerRegistros();
    }

}

document.addEventListener("DOMContentLoaded", () => {

    const registroDiario = new RegistroDiario();

    registroDiario.iniciar();

});
