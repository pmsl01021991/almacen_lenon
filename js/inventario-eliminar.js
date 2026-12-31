
import {
    eliminarMaterial
} from "./inventario-firebase.js";

import {
    notificarExito,
    notificarError
} from "./notificaciones.js";


class InventarioEliminar {

    constructor(opciones) {

        this.tabla = opciones.tabla;

        this.obtenerMateriales = opciones.obtenerMateriales;

        this.actualizarInventario = opciones.actualizarInventario;

        this.modal = document.getElementById("modalConfirmarEliminar");

        this.nombreMaterial = document.getElementById("nombreMaterialEliminar");

        this.btnCancelar = document.getElementById("btnCancelarEliminar");

        this.btnConfirmar = document.getElementById("btnConfirmarEliminar");

        this.materialPorEliminar = null;

    }


    // SOLICITAR ELIMINACIÓN
    solicitarEliminar(id) {

        const materiales = this.obtenerMateriales();

        const material = materiales.find(item => item.id === id);

        if (!material) {

            notificarError("No se encontró el material seleccionado.");

            return;

        }

        this.materialPorEliminar = id;

        this.nombreMaterial.textContent = material.material;

        this.modal.classList.add("activo");

    }


    // CANCELAR ELIMINACIÓN
    cancelarEliminar() {

        this.modal.classList.remove("activo");

        this.materialPorEliminar = null;

    }


    // CONFIRMAR ELIMINACIÓN
    async confirmarEliminar() {

        if (!this.materialPorEliminar) return;

        const id = this.materialPorEliminar;

        this.btnConfirmar.disabled = true;

        this.btnConfirmar.textContent = "Eliminando...";

        try {

            await eliminarMaterial(id);

            this.cancelarEliminar();

            await this.actualizarInventario();

            notificarExito("Material eliminado correctamente.");

        } catch (error) {

            console.error("Error eliminando material:", error);

            notificarError("No se pudo eliminar el material.");

        } finally {

            this.btnConfirmar.disabled = false;

            this.btnConfirmar.textContent = "Eliminar material";

        }

    }


    // CONFIGURAR EVENTOS
    configurarEventos() {

        this.tabla.addEventListener("click", evento => {

            const botonEliminar = evento.target.closest(
                ".btn-eliminar-material"
            );

            if (!botonEliminar) return;

            this.solicitarEliminar(botonEliminar.dataset.id);

        });

        this.btnCancelar.addEventListener("click", () => {

            this.cancelarEliminar();

        });

        this.btnConfirmar.addEventListener("click", () => {

            this.confirmarEliminar();

        });

        this.modal.addEventListener("click", evento => {

            if (evento.target === this.modal) {

                this.cancelarEliminar();

            }

        });

    }


    // INICIAR
    iniciar() {

        this.configurarEventos();

    }

}


export default InventarioEliminar;
