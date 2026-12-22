import { RegistroDiarioEdicion } from "./registro-diario-edicion.js";
import { consultarRegistrosFirestore, guardarRegistroFirestore} from "./registro-diario-firebase.js";
import {  RegistroDiarioTabla} from "./registro-diario-tabla.js";
import {  notificarExito,  notificarError} from "./notificaciones.js";
import { RegistroDiarioDescargas } from "./registro-diario-descargas.js";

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
        this.descargas = new RegistroDiarioDescargas(this);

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


    // EVENTOS
    configurarEventos() {

        this.descargas.configurarDescargas();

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
