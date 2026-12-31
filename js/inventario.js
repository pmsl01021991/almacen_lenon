
import {
    consultarInventario
} from "./inventario-firebase.js";

import InventarioOperaciones from "./inventario-operaciones.js";
import InventarioEliminar from "./inventario-eliminar.js";

import {
    notificarError
} from "./notificaciones.js";


class Inventario {

    constructor() {

        this.tabla = document.getElementById("tablaInventario");
        this.buscador = document.getElementById("buscarMaterial");
        this.filtroCategoria = document.getElementById("filtrarCategoria");

        this.btnActualizar = document.getElementById("btnActualizar");
        this.totalMateriales = document.getElementById("totalMateriales");

        this.materiales = [];

        this.operaciones = null;
        this.eliminacion = null;

    }


    // CONSULTAR FIRESTORE
    async obtenerInventario() {

        try {

            this.materiales = await consultarInventario();

            return this.materiales;

        } catch (error) {

            console.error("Error consultando inventario:", error);

            notificarError("No se pudo cargar el inventario.");

            return null;

        }

    }


    // MOSTRAR INVENTARIO
    async mostrarInventario() {

        const materiales = await this.obtenerInventario();

        if (materiales === null) return;

        this.tabla.innerHTML = "";

        if (materiales.length === 0) {

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 7;
            celda.textContent = "Todavía no hay materiales registrados.";

            celda.style.textAlign = "center";
            celda.style.padding = "30px";
            celda.style.color = "#999";

            fila.appendChild(celda);
            this.tabla.appendChild(fila);

        } else {

            materiales.forEach(material => {

                const fila = document.createElement("tr");

                const valores = [
                    material.codigo || "—",
                    material.categoria || "—",
                    material.material || "—",
                    material.cantidadAnotada || "—",
                    material.unidadAnotada || "—",
                    material.observaciones || "—"
                ];

                valores.forEach(valor => {

                    const celda = document.createElement("td");

                    celda.textContent = valor;

                    fila.appendChild(celda);

                });


                // COLUMNA ACCIONES
                const celdaAcciones = document.createElement("td");

                const btnEditar = document.createElement("button");

                btnEditar.type = "button";
                btnEditar.className = "btn-editar-material";
                btnEditar.textContent = "✎ Editar";
                btnEditar.dataset.id = material.id;

                const btnEliminar = document.createElement("button");

                btnEliminar.type = "button";
                btnEliminar.className = "btn-eliminar-material";
                btnEliminar.textContent = "🗑 Eliminar";
                btnEliminar.dataset.id = material.id;

                celdaAcciones.appendChild(btnEditar);
                celdaAcciones.appendChild(btnEliminar);

                fila.appendChild(celdaAcciones);

                this.tabla.appendChild(fila);

            });

        }

        this.actualizarIndicadores(materiales);
        this.cargarCategorias(materiales);
        this.filtrarMateriales();

    }


    // ACTUALIZAR INDICADORES
    actualizarIndicadores(materiales) {

        this.totalMateriales.textContent = materiales.length;

    }


    // CARGAR CATEGORÍAS
    cargarCategorias(materiales) {

        const categoriaActual = this.filtroCategoria.value;

        const categorias = [...new Set(
            materiales.map(material => material.categoria).filter(Boolean)
        )];

        this.filtroCategoria.innerHTML =
            '<option value="">Todas las categorías</option>';

        categorias.forEach(categoria => {

            const opcion = document.createElement("option");

            opcion.value = categoria;
            opcion.textContent = categoria;

            this.filtroCategoria.appendChild(opcion);

        });

        this.filtroCategoria.value =
            categorias.includes(categoriaActual) ? categoriaActual : "";

    }


    // FILTRAR MATERIALES
    filtrarMateriales() {

        const texto = this.buscador.value.toLowerCase().trim();
        const categoria = this.filtroCategoria.value;

        Array.from(this.tabla.querySelectorAll("tr")).forEach(fila => {

            if (fila.cells.length !== 7) return;

            const codigo = fila.cells[0].textContent.toLowerCase();
            const nombre = fila.cells[2].textContent.toLowerCase();
            const categoriaFila = fila.cells[1].textContent.trim();

            const coincideTexto =
                codigo.includes(texto) || nombre.includes(texto);

            const coincideCategoria =
                !categoria || categoriaFila === categoria;

            fila.style.display =
                coincideTexto && coincideCategoria ? "" : "none";

        });

    }


    // CONFIGURAR EVENTOS
    configurarEventos() {

        this.buscador.addEventListener("input", () => {
            this.filtrarMateriales();
        });

        this.filtroCategoria.addEventListener("change", () => {
            this.filtrarMateriales();
        });

        this.btnActualizar.addEventListener("click", () => {

            this.buscador.value = "";
            this.filtroCategoria.value = "";

            this.mostrarInventario();

        });

    }


    // INICIAR
    async iniciar() {

        this.configurarEventos();

        this.operaciones = new InventarioOperaciones({

            obtenerMateriales: () => this.materiales,

            actualizarInventario: () => this.mostrarInventario()

        });

        this.operaciones.iniciar();

        this.eliminacion = new InventarioEliminar({

            tabla: this.tabla,

            obtenerMateriales: () => this.materiales,

            actualizarInventario: () => this.mostrarInventario()

        });

        this.eliminacion.iniciar();

        await this.mostrarInventario();

    }

}


document.addEventListener("DOMContentLoaded", () => {

    const inventario = new Inventario();

    inventario.iniciar();

});
