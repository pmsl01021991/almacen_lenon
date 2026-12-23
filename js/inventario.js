
import {
    consultarInventario,
    registrarMaterial
} from "./inventario-firebase.js";

import {
    notificarExito,
    notificarError,
    notificarAdvertencia
} from "./notificaciones.js";


class Inventario {

    constructor() {

        this.tabla = document.getElementById("tablaInventario");
        this.buscador = document.getElementById("buscarMaterial");
        this.filtroCategoria = document.getElementById("filtrarCategoria");
        this.filtroEstado = document.getElementById("filtrarEstado");

        this.btnActualizar = document.getElementById("btnActualizar");
        this.btnNuevoMaterial = document.getElementById("btnNuevoMaterial");

        this.totalMateriales = document.getElementById("totalMateriales");
        this.materialesConfirmados = document.getElementById("materialesConfirmados");
        this.materialesPendientes = document.getElementById("materialesPendientes");

        this.modal = document.getElementById("modalNuevoMaterial");
        this.formulario = document.getElementById("formNuevoMaterial");

        this.btnCerrarModal = document.getElementById("btnCerrarModal");
        this.btnCancelarMaterial = document.getElementById("btnCancelarMaterial");
        this.btnGuardarMaterial = document.getElementById("btnGuardarMaterial");

        this.materiales = [];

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

    // MOSTRAR STOCK
    mostrarStock(stock) {

        if (!stock || stock.length === 0) {
            return "Sin existencias confirmadas";
        }

        return stock.map(item =>
            `${item.cantidad} ${item.unidad.toLowerCase()}`
        ).join(" + ");

    }

    // MOSTRAR TABLA
    async mostrarInventario() {

        const materiales = await this.obtenerInventario();

        if (materiales === null) return;

        this.tabla.innerHTML = "";

        if (materiales.length === 0) {

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 8;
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
                    this.mostrarStock(material.stock),
                    material.estado || "Por confirmar",
                    material.observaciones || "—"
                ];

                valores.forEach((valor, indice) => {

                    const celda = document.createElement("td");

                    if (indice === 6) {

                        const estado = document.createElement("span");

                        estado.className =
                            material.estado === "Confirmado"
                                ? "status-confirmed"
                                : material.estado === "Mixto"
                                    ? "status-mixed"
                                    : "status-pending";

                        estado.textContent = material.estado || "Por confirmar";

                        celda.appendChild(estado);

                    } else {

                        celda.textContent = valor;

                    }

                    fila.appendChild(celda);

                });

                this.tabla.appendChild(fila);

            });

        }

        this.actualizarIndicadores(materiales);
        this.cargarCategorias(materiales);
        this.filtrarMateriales();

    }

    // INDICADORES
    actualizarIndicadores(materiales) {

        const confirmados = materiales.filter(material =>
            material.estado === "Confirmado"
        );

        const pendientes = materiales.filter(material =>
            material.estado === "Por confirmar"
        );

        this.totalMateriales.textContent = materiales.length;
        this.materialesConfirmados.textContent = confirmados.length;
        this.materialesPendientes.textContent = pendientes.length;

    }

    // CATEGORÍAS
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

    // FILTROS
    filtrarMateriales() {

        const texto = this.buscador.value.toLowerCase().trim();
        const categoria = this.filtroCategoria.value;
        const estado = this.filtroEstado.value;

        Array.from(this.tabla.querySelectorAll("tr")).forEach(fila => {

            if (fila.cells.length !== 8) return;

            const codigo = fila.cells[0].textContent.toLowerCase();
            const nombre = fila.cells[2].textContent.toLowerCase();
            const categoriaFila = fila.cells[1].textContent.trim();
            const estadoFila = fila.cells[6].textContent.trim();

            const coincideTexto =
                codigo.includes(texto) || nombre.includes(texto);

            const coincideCategoria =
                !categoria || categoriaFila === categoria;

            const coincideEstado =
                !estado || estadoFila === estado;

            fila.style.display =
                coincideTexto && coincideCategoria && coincideEstado
                    ? ""
                    : "none";

        });

    }

    // ABRIR MODAL
    abrirModal() {

        this.formulario.reset();
        this.modal.classList.add("activo");

        document.getElementById("codigoMaterial").focus();

    }

    // CERRAR MODAL
    cerrarModal() {

        this.modal.classList.remove("activo");

        this.formulario.reset();

    }

    // GUARDAR MATERIAL
    async guardarNuevoMaterial(evento) {

        evento.preventDefault();

        const datos = {

            codigo: document.getElementById("codigoMaterial").value.trim().toUpperCase(),

            categoria: document.getElementById("categoriaMaterial").value.trim(),

            material: document.getElementById("nombreMaterial").value.trim(),

            cantidadAnotada: document.getElementById("cantidadAnotada").value.trim(),

            unidadAnotada: document.getElementById("unidadMaterial").value.trim(),

            observaciones: document.getElementById("observacionesMaterial").value.trim()

        };

        if (!datos.codigo || !datos.categoria || !datos.material) {

            notificarAdvertencia("Completa el código, la categoría y el material.");

            return;

        }

        this.btnGuardarMaterial.disabled = true;
        this.btnGuardarMaterial.textContent = "Guardando...";

        try {

            // EVITAR CÓDIGOS DUPLICADOS
            const codigoExiste = this.materiales.some(material =>
                (material.codigo || "").toUpperCase() === datos.codigo
            );

            if (codigoExiste) {

                notificarAdvertencia("Ya existe un material con ese código.");

                return;

            }

            await registrarMaterial(datos);

            this.cerrarModal();

            this.buscador.value = "";
            this.filtroCategoria.value = "";
            this.filtroEstado.value = "";

            await this.mostrarInventario();

            notificarExito("Material registrado correctamente.");

        } catch (error) {

            console.error("Error registrando material:", error);

            notificarError("No se pudo registrar el material en Firestore.");

        } finally {

            this.btnGuardarMaterial.disabled = false;
            this.btnGuardarMaterial.textContent = "Guardar material";

        }

    }

    // EVENTOS
    configurarEventos() {

        this.buscador.addEventListener("input", () => {
            this.filtrarMateriales();
        });

        this.filtroCategoria.addEventListener("change", () => {
            this.filtrarMateriales();
        });

        this.filtroEstado.addEventListener("change", () => {
            this.filtrarMateriales();
        });

        this.btnActualizar.addEventListener("click", () => {

            this.buscador.value = "";
            this.filtroCategoria.value = "";
            this.filtroEstado.value = "";

            this.mostrarInventario();

        });

        this.btnNuevoMaterial.addEventListener("click", () => {
            this.abrirModal();
        });

        this.btnCerrarModal.addEventListener("click", () => {
            this.cerrarModal();
        });

        this.btnCancelarMaterial.addEventListener("click", () => {
            this.cerrarModal();
        });

        this.formulario.addEventListener("submit", evento => {
            this.guardarNuevoMaterial(evento);
        });

        this.modal.addEventListener("click", evento => {

            if (evento.target === this.modal) {
                this.cerrarModal();
            }

        });

    }

    // INICIAR
    async iniciar() {

        this.configurarEventos();

        await this.mostrarInventario();

    }

}


document.addEventListener("DOMContentLoaded", () => {

    const inventario = new Inventario();

    inventario.iniciar();

});
