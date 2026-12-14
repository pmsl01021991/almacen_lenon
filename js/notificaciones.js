
import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

// Estilo general de los mensajes rápidos
const toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    background: "#ffffff",
    color: "#0B1F38",
    customClass: {
        popup: "toast-mega"
    }
});

// Mensaje de éxito
export function notificarExito(mensaje) {
    toast.fire({
        icon: "success",
        title: mensaje
    });
}

// Mensaje de error
export function notificarError(mensaje) {
    toast.fire({
        icon: "error",
        title: mensaje,
        timer: 4000
    });
}


export function notificarAdvertencia(mensaje) {
    Swal.fire({
        icon: "warning",
        title: "¡Atención!",
        text: mensaje,
        confirmButtonText: "Entendido",
        confirmButtonColor: "#12345A",
        background: "#ffffff",
        color: "#0B1F38",
        backdrop: "rgba(5, 18, 35, 0.75)",
        allowOutsideClick: false,
        customClass: {
            popup: "mega-alerta-central",
            title: "mega-alerta-titulo",
            confirmButton: "mega-alerta-boton"
        }
    });
}


// Mensaje informativo
export function notificarInfo(mensaje) {
    toast.fire({
        icon: "info",
        title: mensaje
    });
}

// Confirmación de acciones importantes
export async function confirmarAccion(mensaje) {

    const resultado = await Swal.fire({
        title: "¿Estás seguro?",
        text: mensaje,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, continuar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#12345A",
        cancelButtonColor: "#64748B",
        reverseButtons: true,
        background: "#ffffff",
        color: "#0B1F38"
    });

    return resultado.isConfirmed;
}
