
import {
    registrarMaterial,
    actualizarMaterial
} from "./inventario-firebase.js";

import {
    notificarExito,
    notificarError,
    notificarAdvertencia
} from "./notificaciones.js";


class InventarioOperaciones {

    constructor(opciones) {

        this.obtenerMateriales = opciones.obtenerMateriales;
        this.actualizarInventario = opciones.actualizarInventario;

        this.btnNuevoMaterial = document.getElementById("btnNuevoMaterial");

        this.modal = document.getElementById("modalNuevoMaterial");
        this.formulario = document.getElementById("formNuevoMaterial");

        this.btnCerrarModal = document.getElementById("btnCerrarModal");
        this.btnCancelarMaterial = document.getElementById("btnCancelarMaterial");
        this.btnGuardarMaterial = document.getElementById("btnGuardarMaterial");

        this.modalTitulo = document.getElementById("modalTitulo");

        this.materialEditando = null;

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

        const materiales = this.obtenerMateriales();

        const material = materiales.find(item => item.id === id);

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
    async guardarMaterial(evento) {

        evento.preventDefault();

        const datos = {

            codigo: document.getElementById("codigoMaterial")
                .value.trim().toUpperCase(),

            categoria: document.getElementById("categoriaMaterial")
                .value.trim(),

            material: document.getElementById("nombreMaterial")
                .value.trim(),

            cantidadAnotada: document.getElementById("cantidadAnotada")
                .value.trim(),

            unidadAnotada: document.getElementById("unidadMaterial")
                .value.trim(),

            observaciones: document.getElementById("observacionesMaterial")
                .value.trim()

        };


        // VALIDAR CAMPOS OBLIGATORIOS
        if (!datos.codigo || !datos.categoria || !datos.material) {

            notificarAdvertencia(
                "Completa el código, la categoría y el material."
            );

            return;

        }


        this.btnGuardarMaterial.disabled = true;
        this.btnGuardarMaterial.textContent = "Guardando...";


        try {

            const materiales = this.obtenerMateriales();

            // EVITAR CÓDIGOS DUPLICADOS
            const codigoExiste = materiales.some(material =>

                (material.codigo || "").toUpperCase() === datos.codigo &&
                material.id !== this.materialEditando

            );

            if (codigoExiste) {

                notificarAdvertencia(
                    "Ya existe un material con ese código."
                );

                return;

            }


            // ACTUALIZAR MATERIAL
            if (this.materialEditando) {

                await actualizarMaterial(
                    this.materialEditando,
                    datos
                );

                this.cerrarModal();

                await this.actualizarInventario();

                notificarExito(
                    "Material actualizado correctamente."
                );

            } else {

                // REGISTRAR MATERIAL NUEVO
                await registrarMaterial(datos);

                this.cerrarModal();

                await this.actualizarInventario();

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


    // CONFIGURAR EVENTOS
    configurarEventos() {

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
            this.guardarMaterial(evento);
        });

        // EDITAR MATERIAL DESDE LA TABLA
        document.getElementById("tablaInventario")
            .addEventListener("click", evento => {

                const botonEditar = evento.target.closest(
                    ".btn-editar-material"
                );

                if (!botonEditar) return;

                this.editarMaterial(botonEditar.dataset.id);

            });

        // CERRAR MODAL AL HACER CLIC EN EL FONDO
        this.modal.addEventListener("click", evento => {

            if (evento.target === this.modal) {
                this.cerrarModal();
            }

        });

    }


    // INICIAR
    iniciar() {

        this.configurarEventos();

    }

}


export default InventarioOperaciones;
