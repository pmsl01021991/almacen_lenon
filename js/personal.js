
import {
    consultarPersonal,
    registrarPersonal,
    actualizarPersonal,
    eliminarPersonalFirestore
} from "./personal-firebase.js";

import {
    comprimirImagen,
    mostrarVistaPrevia
} from "./personal-imagenes.js";

import {
    notificarExito,
    notificarError,
    confirmarAccion
} from "./notificaciones.js";

// ELEMENTOS DEL DOM
const btnNuevoPersonal = document.getElementById("btnNuevoPersonal");
const totalPersonal = document.getElementById("totalPersonal");
const totalActivos = document.getElementById("totalActivos");
const totalInactivos = document.getElementById("totalInactivos");

const buscarPersonal = document.getElementById("buscarPersonal");
const btnActualizarPersonal = document.getElementById("btnActualizarPersonal");
const contenedorPersonal = document.getElementById("contenedorPersonal");

const modalPersonal = document.getElementById("modalPersonal");
const formPersonal = document.getElementById("formPersonal");
const tituloModalPersonal = document.getElementById("tituloModalPersonal");
const btnCerrarModalPersonal = document.getElementById("btnCerrarModalPersonal");

const nombrePersonal = document.getElementById("nombrePersonal");
const fechaRegistroPersonal = document.getElementById("fechaRegistroPersonal");
const estadoPersonal = document.getElementById("estadoPersonal");
const imagenPersonal = document.getElementById("imagenPersonal");
const vistaPreviaPersonal = document.getElementById("vistaPreviaPersonal");

const btnCancelarPersonal = document.getElementById("btnCancelarPersonal");
const btnGuardarPersonal = document.getElementById("btnGuardarPersonal");

// ESTADO
let personalRegistrado = [];
let personalEditando = null;
let imagenActual = "";

// INICIAR
configurarEventos();
cargarPersonal();

// EVENTOS
function configurarEventos() {
    btnNuevoPersonal.addEventListener("click", abrirModalNuevo);

    btnCerrarModalPersonal.addEventListener("click", cerrarModal);
    btnCancelarPersonal.addEventListener("click", cerrarModal);

    btnActualizarPersonal.addEventListener("click", cargarPersonal);

    buscarPersonal.addEventListener("input", () => {
        mostrarPersonal(buscarPersonal.value);
    });

    imagenPersonal.addEventListener("change", gestionarImagen);

    formPersonal.addEventListener("submit", guardarPersonal);

    modalPersonal.addEventListener("click", (evento) => {
        if (evento.target === modalPersonal) {
            cerrarModal();
        }
    });
}

// CARGAR PERSONAL
async function cargarPersonal() {
    try {
        contenedorPersonal.innerHTML = `
            <div class="personnel-empty">
                Cargando personal...
            </div>
        `;

        personalRegistrado = await consultarPersonal();

        personalRegistrado.sort((a, b) =>
            (a.nombre || "").localeCompare(b.nombre || "", "es")
        );

        actualizarEstadisticas();
        mostrarPersonal(buscarPersonal.value);

    } catch (error) {
        console.error("Error al cargar personal:", error);
        contenedorPersonal.innerHTML = `
            <div class="personnel-empty">
                No se pudo cargar el personal.
            </div>
        `;
        notificarError("No se pudo cargar el personal.");
    }
}

// ESTADÍSTICAS
function actualizarEstadisticas() {
    const activos = personalRegistrado.filter(
        persona => persona.estado === "Activo"
    ).length;

    const inactivos = personalRegistrado.filter(
        persona => persona.estado === "Inactivo"
    ).length;

    totalPersonal.textContent = personalRegistrado.length;
    totalActivos.textContent = activos;
    totalInactivos.textContent = inactivos;
}

// MOSTRAR PERSONAL
function mostrarPersonal(filtro = "") {
    const busqueda = filtro.trim().toLowerCase();

    const resultados = personalRegistrado.filter(persona =>
        (persona.nombre || "").toLowerCase().includes(busqueda)
    );

    if (resultados.length === 0) {
        contenedorPersonal.innerHTML = `
            <div class="personnel-empty">
                ${busqueda
                    ? "No se encontraron trabajadores."
                    : "Todavía no hay personal registrado."}
            </div>
        `;
        return;
    }

    contenedorPersonal.innerHTML = resultados.map(persona => `
        <article class="personnel-card">
            <div class="personnel-card-image">
                ${
                    persona.imagen
                        ? `<img src="${escaparAtributo(persona.imagen)}" alt="${escaparAtributo(persona.nombre)}">`
                        : `<span>Sin foto</span>`
                }
            </div>

            <div class="personnel-card-info">
                <h3>${escaparHTML(persona.nombre || "")}</h3>

                <p>
                    Primera solicitud de material:
                    <strong>${formatearFecha(persona.fecha_registro)}</strong>
                </p>

                <span class="personnel-status ${
                    persona.estado === "Activo" ? "activo" : "inactivo"
                }">
                    ${escaparHTML(persona.estado || "Sin estado")}
                </span>
            </div>

            <div class="personnel-card-actions">
                <button
                    type="button"
                    class="btn-secondary"
                    data-accion="editar"
                    data-id="${escaparAtributo(persona.id)}">
                    Editar
                </button>

                <button
                    type="button"
                    class="btn-secondary"
                    data-accion="eliminar"
                    data-id="${escaparAtributo(persona.id)}">
                    Eliminar
                </button>
            </div>
        </article>
    `).join("");

    contenedorPersonal.querySelectorAll("[data-accion]").forEach(boton => {
        boton.addEventListener("click", () => {
            const id = boton.dataset.id;
            const accion = boton.dataset.accion;

            if (accion === "editar") {
                abrirModalEditar(id);
            } else if (accion === "eliminar") {
                eliminarPersonal(id);
            }
        });
    });
}

// ABRIR MODAL NUEVO
function abrirModalNuevo() {
    personalEditando = null;
    imagenActual = "";

    formPersonal.reset();
    mostrarVistaPrevia(vistaPreviaPersonal, "");

    tituloModalPersonal.textContent = "Registrar personal";
    btnGuardarPersonal.textContent = "Guardar";

    modalPersonal.classList.add("show");
}

// ABRIR MODAL EDITAR
function abrirModalEditar(id) {
    const persona = personalRegistrado.find(item => item.id === id);

    if (!persona) return;

    personalEditando = id;
    imagenActual = persona.imagen || "";

    formPersonal.reset();

    nombrePersonal.value = persona.nombre || "";
    fechaRegistroPersonal.value = persona.fecha_registro || "";
    estadoPersonal.value = persona.estado || "Activo";

    mostrarVistaPrevia(vistaPreviaPersonal, imagenActual);

    tituloModalPersonal.textContent = "Editar personal";
    btnGuardarPersonal.textContent = "Actualizar";

    modalPersonal.classList.add("show");
}

// CERRAR MODAL
function cerrarModal() {
    modalPersonal.classList.remove("show");
    formPersonal.reset();

    personalEditando = null;
    imagenActual = "";

    mostrarVistaPrevia(vistaPreviaPersonal, "");
}

// GESTIONAR IMAGEN
async function gestionarImagen() {
    const archivo = imagenPersonal.files[0];

    if (!archivo) return;

    try {
        imagenActual = await comprimirImagen(archivo);
        mostrarVistaPrevia(vistaPreviaPersonal, imagenActual);

    } catch (error) {
        console.error("Error al procesar imagen:", error);
        notificarError(error.message || "No se pudo procesar la imagen.");

        imagenPersonal.value = "";
    }
}

// GUARDAR PERSONAL
async function guardarPersonal(evento) {
    evento.preventDefault();

    const nombre = nombrePersonal.value.trim();
    const fecha = fechaRegistroPersonal.value;
    const estado = estadoPersonal.value;

    if (!nombre || !fecha || !estado) {
        notificarError("Completa todos los campos obligatorios.");
        return;
    }

    const datos = {
        nombre,
        fecha_registro: fecha,
        estado,
        imagen: imagenActual
    };

    try {
        btnGuardarPersonal.disabled = true;
        btnGuardarPersonal.textContent = "Guardando...";

        if (personalEditando) {
            await actualizarPersonal(personalEditando, datos);
            notificarExito("Personal actualizado correctamente.");
        } else {
            await registrarPersonal(datos);
            notificarExito("Personal registrado correctamente.");
        }

        cerrarModal();
        await cargarPersonal();

    } catch (error) {
        console.error("Error al guardar personal:", error);
        notificarError("No se pudo guardar el registro.");

    } finally {
        btnGuardarPersonal.disabled = false;
        btnGuardarPersonal.textContent = personalEditando
            ? "Actualizar"
            : "Guardar";
    }
}

// ELIMINAR PERSONAL
async function eliminarPersonal(id) {
    const persona = personalRegistrado.find(item => item.id === id);

    if (!persona) return;

    const confirmado = await confirmarAccion(
        `¿Deseas eliminar el registro de ${persona.nombre}?`
    );

    if (!confirmado) return;

    try {
        await eliminarPersonalFirestore(id);

        notificarExito("Registro eliminado correctamente.");
        await cargarPersonal();

    } catch (error) {
        console.error("Error al eliminar personal:", error);
        notificarError("No se pudo eliminar el registro.");
    }
}

// FORMATEAR FECHA
function formatearFecha(fecha) {
    if (!fecha) return "No registrada";

    const partes = fecha.split("-");

    if (partes.length !== 3) return fecha;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// PROTEGER TEXTO HTML
function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

// PROTEGER ATRIBUTOS HTML
function escaparAtributo(valor) {
    return escaparHTML(valor);
}
