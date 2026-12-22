
import {
    consultarProductos,
    registrarProducto,
    actualizarProducto,
    eliminarProductoFirestore
} from "./productos-firebase.js";

import {
    comprimirImagen,
    mostrarVistaPrevia
} from "./productos-imagenes.js";

import {
    notificarExito,
    notificarError,
    notificarAdvertencia,
    confirmarAccion
} from "./notificaciones.js";

// ELEMENTOS HTML
const btnNuevoProducto = document.getElementById("btnNuevoProducto");
const btnCerrarModal = document.getElementById("btnCerrarModalProducto");
const btnCancelarProducto = document.getElementById("btnCancelarProducto");
const btnActualizarProductos = document.getElementById("btnActualizarProductos");

const modalProducto = document.getElementById("modalProducto");
const formProducto = document.getElementById("formProducto");

const tituloModal = document.getElementById("tituloModalProducto");
const nombreProducto = document.getElementById("nombreProducto");
const imagenProducto = document.getElementById("imagenProducto");
const vistaPreviaImagen = document.getElementById("vistaPreviaImagen");

const buscarProducto = document.getElementById("buscarProducto");
const contenedorProductos = document.getElementById("contenedorProductos");
const totalProductos = document.getElementById("totalProductos");

// VARIABLES
let productos = [];
let productoEditando = null;
let imagenSeleccionada = null;

// INICIAR
configurarEventos();
cargarProductos();

// CONFIGURAR EVENTOS
function configurarEventos() {

    btnNuevoProducto.addEventListener("click", abrirModalNuevo);

    btnCerrarModal.addEventListener("click", cerrarModal);
    btnCancelarProducto.addEventListener("click", cerrarModal);

    btnActualizarProductos.addEventListener("click", cargarProductos);

    formProducto.addEventListener("submit", guardarProducto);

    buscarProducto.addEventListener("input", filtrarProductos);

    imagenProducto.addEventListener("change", previsualizarImagen);

    modalProducto.addEventListener("click", (e) => {

        if (e.target === modalProducto) {
            cerrarModal();
        }
    });

    contenedorProductos.addEventListener("click", (e) => {

        const editar = e.target.closest(".btn-editar-producto");
        const eliminar = e.target.closest(".btn-eliminar-producto");

        if (editar) {
            editarProducto(editar.dataset.id);
        }

        if (eliminar) {
            eliminarProducto(eliminar.dataset.id);
        }
    });
}

// CARGAR PRODUCTOS
async function cargarProductos() {

    contenedorProductos.innerHTML = `
        <div class="products-empty">Cargando productos...</div>
    `;

    try {

        productos = await consultarProductos();

        productos.sort((a, b) =>
            (a.nombre || "").localeCompare(b.nombre || "", "es")
        );

        mostrarProductos(productos);

    } catch (error) {

        console.error(error);

        contenedorProductos.innerHTML = `
            <div class="products-empty">
                No se pudieron cargar los productos.
            </div>
        `;

        notificarError("Error al consultar los productos.");
    }
}

// MOSTRAR PRODUCTOS
function mostrarProductos(lista) {

    totalProductos.textContent = lista.length;

    if (lista.length === 0) {

        contenedorProductos.innerHTML = `
            <div class="products-empty">
                <p>No hay productos registrados.</p>
                <span>Agrega un producto para comenzar tu catálogo.</span>
            </div>
        `;

        return;
    }

    contenedorProductos.innerHTML = lista.map(producto => {

        const nombre = escaparHTML(producto.nombre || "Sin nombre");

        return `
            <article class="product-card">

                <div class="product-card-image">
                    <img
                        src="${producto.imagen || ""}"
                        alt="${nombre}"
                        loading="lazy"
                    >
                </div>

                <div class="product-card-info">
                    <h3>${nombre}</h3>
                </div>

                <div class="product-card-actions">

                    <button
                        type="button"
                        class="btn-secondary btn-editar-producto"
                        data-id="${producto.id}">
                        Editar
                    </button>

                    <button
                        type="button"
                        class="btn-secondary btn-eliminar-producto"
                        data-id="${producto.id}">
                        Eliminar
                    </button>

                </div>

            </article>
        `;

    }).join("");
}

// BUSCAR PRODUCTOS
function filtrarProductos() {

    const busqueda = buscarProducto.value.trim().toLowerCase();

    const resultado = productos.filter(producto =>
        (producto.nombre || "").toLowerCase().includes(busqueda)
    );

    mostrarProductos(resultado);
}

// ABRIR MODAL NUEVO
function abrirModalNuevo() {

    productoEditando = null;
    imagenSeleccionada = null;

    formProducto.reset();

    tituloModal.textContent = "Registrar producto";

    vistaPreviaImagen.innerHTML = "";

    modalProducto.classList.add("show");
}

// CERRAR MODAL
function cerrarModal() {

    modalProducto.classList.remove("show");

    formProducto.reset();

    productoEditando = null;
    imagenSeleccionada = null;

    vistaPreviaImagen.innerHTML = "";
}

// PREVISUALIZAR IMAGEN
async function previsualizarImagen() {

    const archivo = imagenProducto.files[0];

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {

        notificarAdvertencia("Selecciona una imagen válida.");

        imagenProducto.value = "";

        return;
    }

    try {

        imagenSeleccionada = await comprimirImagen(archivo);

        mostrarVistaPrevia(vistaPreviaImagen, imagenSeleccionada);

    } catch (error) {

        console.error(error);

        imagenSeleccionada = null;
        imagenProducto.value = "";

        notificarError("No se pudo procesar la imagen.");
    }
}

// GUARDAR PRODUCTO
async function guardarProducto(e) {

    e.preventDefault();

    const nombre = nombreProducto.value.trim();

    if (!nombre) {
        notificarAdvertencia("Ingresa el nombre del producto.");
        return;
    }

    if (!productoEditando && !imagenSeleccionada) {
        notificarAdvertencia("Selecciona una imagen para el producto.");
        return;
    }

    const btnGuardar = document.getElementById("btnGuardarProducto");

    btnGuardar.disabled = true;

    try {

        const datos = {
            nombre: nombre
        };

        if (imagenSeleccionada) {
            datos.imagen = imagenSeleccionada;
        }

        if (productoEditando) {

            await actualizarProducto(productoEditando, datos);

            notificarExito("Producto actualizado correctamente.");

        } else {

            await registrarProducto(datos);

            notificarExito("Producto registrado correctamente.");
        }

        cerrarModal();

        await cargarProductos();

    } catch (error) {

        console.error(error);

        notificarError("No se pudo guardar el producto.");

    } finally {

        btnGuardar.disabled = false;
    }
}

// EDITAR PRODUCTO
function editarProducto(id) {

    const producto = productos.find(p => p.id === id);

    if (!producto) {
        notificarError("No se encontró el producto.");
        return;
    }

    productoEditando = id;
    imagenSeleccionada = null;

    formProducto.reset();

    tituloModal.textContent = "Editar producto";

    nombreProducto.value = producto.nombre || "";

    vistaPreviaImagen.innerHTML = "";

    if (producto.imagen) {
        mostrarVistaPrevia(vistaPreviaImagen, producto.imagen);
    }

    modalProducto.classList.add("show");
}

// ELIMINAR PRODUCTO
async function eliminarProducto(id) {

    const producto = productos.find(p => p.id === id);

    if (!producto) {
        notificarError("No se encontró el producto.");
        return;
    }

    const confirmado = await confirmarAccion(
        `¿Deseas eliminar el producto "${producto.nombre}"?`
    );

    if (!confirmado) return;

    try {

        await eliminarProductoFirestore(id);

        notificarExito("Producto eliminado correctamente.");

        await cargarProductos();

    } catch (error) {

        console.error(error);

        notificarError("No se pudo eliminar el producto.");
    }
}

// PROTEGER TEXTO HTML
function escaparHTML(texto) {

    return String(texto).replace(/[&<>"']/g, caracter => {

        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caracter];
    });
}
