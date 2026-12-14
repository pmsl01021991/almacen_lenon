
class Inventario {

    constructor() {

        this.tabla = document.getElementById("tablaInventario");
        this.buscador = document.getElementById("buscarMaterial");
        this.filtroCategoria = document.getElementById("filtrarCategoria");
        this.filtroEstado = document.getElementById("filtrarEstado");
        this.btnActualizar = document.getElementById("btnActualizar");

        this.totalMateriales = document.getElementById("totalMateriales");
        this.materialesConfirmados = document.getElementById("materialesConfirmados");
        this.materialesPendientes = document.getElementById("materialesPendientes");

        this.STORAGE_KEY = "mega_inventario";

    }

    obtenerInventario() {

        const guardado = localStorage.getItem(this.STORAGE_KEY);

        if (guardado) {

            try {
                return JSON.parse(guardado);
            } catch (error) {
                console.error("Error leyendo inventario:", error);
            }

        }

        const materiales = Array.from(this.tabla.querySelectorAll("tr"))
            .filter(fila => fila.cells.length === 8)
            .map(fila => {

                const cantidad = fila.cells[3].textContent.trim();
                const unidad = fila.cells[4].textContent.trim();
                const estado = fila.cells[6].textContent.trim();

                let stock = [];

                if (cantidad === "5 paquetes + 7 unidades") {

                    stock = [
                        { unidad: "Paquetes", cantidad: 5 },
                        { unidad: "Unidades", cantidad: 7 }
                    ];

                } else if (
                    cantidad !== "—" &&
                    !isNaN(Number(cantidad)) &&
                    unidad !== "—" &&
                    unidad !== "Mixto"
                ) {

                    stock = [
                        { unidad, cantidad: Number(cantidad) }
                    ];

                }

                return {

                    codigo: fila.cells[0].textContent.trim(),
                    categoria: fila.cells[1].textContent.trim(),
                    material: fila.cells[2].textContent.trim(),
                    cantidadAnotada: cantidad,
                    unidadAnotada: unidad,
                    estado,
                    observaciones: fila.cells[7].textContent.trim(),
                    stock

                };

            });

        this.guardarInventario(materiales);

        return materiales;

    }

    guardarInventario(materiales) {

        localStorage.setItem(
            this.STORAGE_KEY,
            JSON.stringify(materiales)
        );

    }

    mostrarStock(stock) {

        if (!stock || stock.length === 0) {
            return "Sin existencias confirmadas";
        }

        return stock.map(item =>
            `${item.cantidad} ${item.unidad.toLowerCase()}`
        ).join(" + ");

    }

    mostrarInventario() {

        const materiales = this.obtenerInventario();

        this.tabla.innerHTML = "";

        materiales.forEach(material => {

            const fila = document.createElement("tr");

            const valores = [
                material.codigo || "—",
                material.categoria,
                material.material,
                material.cantidadAnotada || "—",
                material.unidadAnotada || "—",
                this.mostrarStock(material.stock),
                material.estado,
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

                    estado.textContent = material.estado;

                    celda.appendChild(estado);

                } else {

                    celda.textContent = valor;

                }

                fila.appendChild(celda);

            });

            this.tabla.appendChild(fila);

        });

        this.actualizarIndicadores(materiales);
        this.cargarCategorias(materiales);
        this.filtrarMateriales();

    }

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

    cargarCategorias(materiales) {

        const categoriaActual = this.filtroCategoria.value;

        const categorias = [...new Set(
            materiales.map(material => material.categoria)
        )];

        this.filtroCategoria.innerHTML =
            '<option value="">Todas las categorías</option>';

        categorias.forEach(categoria => {

            const opcion = document.createElement("option");

            opcion.value = categoria;
            opcion.textContent = categoria;

            this.filtroCategoria.appendChild(opcion);

        });

        this.filtroCategoria.value = categoriaActual;

    }

    filtrarMateriales() {

        const texto = this.buscador.value.toLowerCase().trim();
        const categoria = this.filtroCategoria.value;
        const estado = this.filtroEstado.value;

        Array.from(this.tabla.querySelectorAll("tr")).forEach(fila => {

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

    }

    iniciar() {

        this.configurarEventos();
        this.mostrarInventario();

    }

}

document.addEventListener("DOMContentLoaded", () => {

    const inventario = new Inventario();

    inventario.iniciar();

});
