
import { db } from "./firebase-config.js";

import {
    collection,
    getDocs,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";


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

    }

    normalizarFecha(fecha) {

        if (!fecha) return "";

        if (fecha instanceof Date) {
            return fecha.toISOString().slice(0, 10);
        }

        return String(fecha).slice(0, 10);

    }

    formatoFecha(fecha) {

        const fechaNormalizada = this.normalizarFecha(fecha);

        if (!fechaNormalizada) return "";

        const [anio, mes, dia] = fechaNormalizada.split("-");

        return `${dia}/${mes}/${anio}`;

    }

    formatoHora(hora) {

        if (!hora) return "No indicado";

        const partes = String(hora).split(":");

        const horas = Number(partes[0]);
        const minutos = Number(partes[1]);

        if (Number.isNaN(horas) || Number.isNaN(minutos)) {
            return hora;
        }

        return new Date(2000, 0, 1, horas, minutos)
            .toLocaleTimeString("es-PE", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true
            });

    }

    obtenerDia(fecha) {

        const dias = [
            "Domingo", "Lunes", "Martes", "Miércoles",
            "Jueves", "Viernes", "Sábado"
        ];

        const [anio, mes, dia] = fecha.split("-").map(Number);

        return dias[new Date(anio, mes - 1, dia).getDay()];

    }

    // CONSULTAR REGISTROS DESDE FIRESTORE
    async obtenerRegistros() {

        try {

            const consulta = collection(db, "registro_diario");

            const respuesta = await getDocs(consulta);

            this.registros = respuesta.docs.map(documento => {

                const registro = documento.data();

                return {

                    id: documento.id,
                    fecha: this.normalizarFecha(registro.fecha),
                    dia: registro.dia,
                    hora: registro.hora,
                    tipo: registro.tipo_movimiento,
                    persona: registro.persona_empresa,
                    detalle: registro.detalle_registro

                };

            });

            this.mostrarRegistros();

        } catch (error) {

            console.error("Error al obtener registros:", error);

            this.tabla.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-message">
                        Error al conectar con Firestore.
                    </td>
                </tr>
            `;

            alert("No se pudieron cargar los registros desde Firestore.");

        }

    }

    cargarTipos() {

        const seleccionActual = this.filtroTipo.value;

        const tipos = [
            ...new Set(this.registros.map(r => r.tipo))
        ].sort();

        this.filtroTipo.innerHTML =
            '<option value="">Todos los movimientos</option>';

        tipos.forEach(tipo => {

            const opcion = document.createElement("option");

            opcion.value = tipo;
            opcion.textContent = tipo;

            this.filtroTipo.appendChild(opcion);

        });

        this.filtroTipo.value = tipos.includes(seleccionActual)
            ? seleccionActual
            : "";

        const datalist = document.getElementById("tiposMovimiento");

        if (datalist) {

            datalist.innerHTML = "";

            tipos.forEach(tipo => {

                const opcion = document.createElement("option");

                opcion.value = tipo;

                datalist.appendChild(opcion);

            });

        }

    }

    crearCelda(fila, texto) {

        const celda = document.createElement("td");

        celda.textContent = texto || "";

        fila.appendChild(celda);

    }

    mostrarRegistros() {

        const texto = this.buscador.value.toLowerCase().trim();
        const fecha = this.filtroFecha.value;
        const tipo = this.filtroTipo.value;

        const filtrados = this.registros.filter(registro => {

            const contenido = [

                registro.fecha,
                registro.dia,
                this.formatoHora(registro.hora),
                registro.tipo,
                registro.persona,
                registro.detalle

            ].join(" ").toLowerCase();

            return (

                contenido.includes(texto) &&
                (!fecha || registro.fecha === fecha) &&
                (!tipo || registro.tipo === tipo)

            );

        });

        this.tabla.innerHTML = "";

        filtrados.forEach(registro => {

            const fila = document.createElement("tr");

            this.crearCelda(fila, this.formatoFecha(registro.fecha));
            this.crearCelda(fila, registro.dia);
            this.crearCelda(fila, this.formatoHora(registro.hora));
            this.crearCelda(fila, registro.tipo);
            this.crearCelda(fila, registro.persona);
            this.crearCelda(fila, registro.detalle);

            this.tabla.appendChild(fila);

        });

        if (filtrados.length === 0) {

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 6;
            celda.textContent = "No se encontraron registros.";
            celda.className = "empty-message";

            fila.appendChild(celda);
            this.tabla.appendChild(fila);

        }

        this.totalRegistros.textContent = this.registros.length;

        this.registrosVisibles.textContent =
            `${filtrados.length} de ${this.registros.length} registros`;

        const fechas = this.registros
            .map(r => r.fecha)
            .filter(Boolean)
            .sort();

        this.fechaInicial.textContent =
            fechas.length ? this.formatoFecha(fechas[0]) : "—";

        this.fechaFinal.textContent =
            fechas.length ? this.formatoFecha(fechas[fechas.length - 1]) : "—";

        this.cargarTipos();

    }

    abrirModal() {

        this.modal.classList.add("show");

        document.getElementById("nuevaFecha").value =
            new Date().toLocaleDateString("en-CA");

    }

    cerrarModal() {

        this.modal.classList.remove("show");

        this.form.reset();

    }

    // GUARDAR REGISTRO DIRECTAMENTE EN FIRESTORE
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
                document.getElementById("nuevoDetalle").value.trim(),

            fecha_creacion: serverTimestamp()

        };

        try {

            await addDoc(
                collection(db, "registro_diario"),
                nuevo
            );

            this.cerrarModal();

            await this.obtenerRegistros();

            alert("Registro guardado correctamente en Firestore.");

        } catch (error) {

            console.error("Error al guardar registro:", error);

            alert("No se pudo guardar el registro en Firestore.");

        }

    }

    configurarEventos() {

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
            this.registrarRegistro(event);
        });

        this.buscador.addEventListener("input", () => {
            this.mostrarRegistros();
        });

        this.filtroFecha.addEventListener("change", () => {
            this.mostrarRegistros();
        });

        this.filtroTipo.addEventListener("change", () => {
            this.mostrarRegistros();
        });

        document.getElementById("btnLimpiarFiltros")
            .addEventListener("click", () => {

                this.buscador.value = "";
                this.filtroFecha.value = "";
                this.filtroTipo.value = "";

                this.mostrarRegistros();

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
