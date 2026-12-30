
import {
    consultarInventario,
    registrarMaterial,
    actualizarMaterial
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

        this.btnActualizar = document.getElementById("btnActualizar");
        this.btnNuevoMaterial = document.getElementById("btnNuevoMaterial");

        this.totalMateriales = document.getElementById("totalMateriales");
        this.modal = document.getElementById("modalNuevoMaterial");
        this.formulario = document.getElementById("formNuevoMaterial");

        this.btnCerrarModal = document.getElementById("btnCerrarModal");
        this.btnCancelarMaterial = document.getElementById("btnCancelarMaterial");
        this.btnGuardarMaterial = document.getElementById("btnGuardarMaterial");
        this.modalTitulo = document.getElementById("modalTitulo");

        this.materiales = [];
        this.materialEditando = null;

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
                    this.mostrarStock(material.stock)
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

                celdaAcciones.appendChild(btnEditar);
                fila.appendChild(celdaAcciones);

                this.tabla.appendChild(fila);

            });

        }

        this.actualizarIndicadores(materiales);
        this.cargarCategorias(materiales);
        this.filtrarMateriales();

    }

    // INDICADORES
    actualizarIndicadores(materiales) {

        this.totalMateriales.textContent = materiales.length;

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
            coincideTexto && coincideCategoria
                ? ""
                : "none";

        });

    }

    // ABRIR MODAL PARA NUEVO MATERIAL
    abrirModal() {

        this.materialEditando = null;

        this.formulario.reset();

        this.modalTitulo.textContent = "Registrar nuevo material";
        this.btnGuardarMaterial.textContent = "Guardar material";

        document.getElementById("codigoMaterial").disabled = false;

        this.modal.classList.add("activo");

        document.getElementById("codigoMaterial").focus();

    }

    // ABRIR MODAL PARA EDITAR
    editarMaterial(id) {

        const material = this.materiales.find(item =>
            item.id === id
        );

        if (!material) {

            notificarError("No se encontró el material seleccionado.");

            return;

        }

        this.materialEditando = id;

        document.getElementById("codigoMaterial").value =
            material.codigo || "";

        document.getElementById("categoriaMaterial").value =
            material.categoria || "";

        document.getElementById("nombreMaterial").value =
            material.material || "";

        document.getElementById("cantidadAnotada").value =
            material.cantidadAnotada === "—"
                ? ""
                : material.cantidadAnotada || "";

        document.getElementById("unidadMaterial").value =
            material.unidadAnotada === "—"
                ? ""
                : material.unidadAnotada || "";

        document.getElementById("observacionesMaterial").value =
            material.observaciones === "—"
                ? ""
                : material.observaciones || "";

        this.modalTitulo.textContent = "Editar material";
        this.btnGuardarMaterial.textContent = "Guardar cambios";

        document.getElementById("codigoMaterial").disabled = false;

        this.modal.classList.add("activo");

        document.getElementById("codigoMaterial").focus();

    }

    // CERRAR MODAL
    cerrarModal() {

        this.modal.classList.remove("activo");

        this.formulario.reset();

        this.materialEditando = null;

        this.modalTitulo.textContent = "Registrar nuevo material";
        this.btnGuardarMaterial.textContent = "Guardar material";

        document.getElementById("codigoMaterial").disabled = false;

    }

    // GUARDAR O ACTUALIZAR MATERIAL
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

            notificarAdvertencia(
                "Completa el código, la categoría y el material."
            );

            return;

        }

        this.btnGuardarMaterial.disabled = true;

        this.btnGuardarMaterial.textContent = "Guardando...";

        try {

            // EVITAR CÓDIGOS DUPLICADOS
            const codigoExiste = this.materiales.some(material =>
                (material.codigo || "").toUpperCase() === datos.codigo &&
                material.id !== this.materialEditando
            );

            if (codigoExiste) {

                notificarAdvertencia(
                    "Ya existe un material con ese código."
                );

                return;

            }

            // ACTUALIZAR MATERIAL EXISTENTE
            if (this.materialEditando) {

                await actualizarMaterial(
                    this.materialEditando,
                    datos
                );

                this.cerrarModal();

                await this.mostrarInventario();

                notificarExito(
                    "Material actualizado correctamente."
                );

            } else {

                // REGISTRAR MATERIAL NUEVO
                await registrarMaterial(datos);

                this.cerrarModal();

                this.buscador.value = "";
                this.filtroCategoria.value = "";

                await this.mostrarInventario();

                notificarExito(
                    "Material registrado correctamente."
                );

            }

        } catch (error) {

            console.error("Error guardando material:", error);

            notificarError(
                "No se pudo guardar el material en Firestore."
            );

        } finally {

            this.btnGuardarMaterial.disabled = false;

            this.btnGuardarMaterial.textContent =
                this.materialEditando
                    ? "Guardar cambios"
                    : "Guardar material";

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


        this.btnActualizar.addEventListener("click", () => {

            this.buscador.value = "";
            this.filtroCategoria.value = "";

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

        // EVENTO PARA EDITAR
        this.tabla.addEventListener("click", evento => {

            const botonEditar = evento.target.closest(
                ".btn-editar-material"
            );

            if (!botonEditar) return;

            this.editarMaterial(botonEditar.dataset.id);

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
