import { notificarExito, notificarError, notificarAdvertencia} from "./notificaciones.js";
import { actualizarRegistroFirestore } from "./registro-diario-firebase.js";

export class RegistroDiarioEdicion {

    constructor(registro, alActualizar) {

        this.registro = registro;
        this.alActualizar = alActualizar;
        this.idEdicion = null;

    }

    estaEditando() {
        return this.idEdicion !== null;
    }

    abrir(id) {

        const item = this.registro.registros.find(
            registro => String(registro.id) === String(id)
        );

        if (!item) {
            notificarAdvertencia("No se encontró el registro seleccionado.");
            return;
        }

        this.idEdicion = id;

        document.getElementById("nuevaFecha").value = item.fecha || "";
        document.getElementById("nuevaHora").value = item.hora || "";
        document.getElementById("nuevoTipo").value = item.tipo || "";
        document.getElementById("nuevaPersona").value = item.persona || "";
        document.getElementById("nuevoDetalle").value = item.detalle || "";

        const botonGuardar = this.registro.form.querySelector(
            '[type="submit"]'
        );

        if (botonGuardar) {
            botonGuardar.textContent = "Guardar cambios";
        }

        this.registro.modal.classList.add("show");
    }

    async guardar(event) {

        event.preventDefault();

        if (!this.idEdicion) return;

        const fecha = document.getElementById("nuevaFecha").value;

        const datosActualizados = {

            fecha,

            dia: this.registro.obtenerDia(fecha),

            hora: document.getElementById("nuevaHora").value || null,

            tipo_movimiento:
                document.getElementById("nuevoTipo").value.trim(),

            persona_empresa:
                document.getElementById("nuevaPersona").value.trim()
                || "No indicado",

            detalle_registro:
                document.getElementById("nuevoDetalle").value.trim()

        };

        try {

            await actualizarRegistroFirestore(
                this.idEdicion,
                datosActualizados
            );

            this.idEdicion = null;

            this.restaurarFormulario();

            this.registro.cerrarModal();

            await this.alActualizar();

            notificarExito("Registro actualizado correctamente.");

        } catch (error) {

            console.error("Error al actualizar registro:", error);

            notificarError("No se pudo actualizar el registro.");

        }

    }

    restaurarFormulario() {

        const botonGuardar = this.registro.form.querySelector(
            '[type="submit"]'
        );

        if (botonGuardar) {
            botonGuardar.textContent = "Guardar registro";
        }

    }

}
