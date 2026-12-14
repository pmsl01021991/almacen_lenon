
// ==========================================
// MEGA ESTRUCTURAS - REGISTRO DIARIO
// Datos almacenados en MySQL
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const API_URL = "/api/registro-diario";

    let registros = [];

    const tabla = document.getElementById("tablaRegistros");
    const buscador = document.getElementById("buscarRegistro");
    const filtroFecha = document.getElementById("filtrarFecha");
    const filtroTipo = document.getElementById("filtrarTipo");

    const totalRegistros = document.getElementById("totalRegistros");
    const fechaInicial = document.getElementById("fechaInicial");
    const fechaFinal = document.getElementById("fechaFinal");
    const registrosVisibles = document.getElementById("registrosVisibles");

    const modal = document.getElementById("modalRegistro");
    const form = document.getElementById("formRegistro");

    // ==========================================
    // FORMATEAR FECHAS
    // ==========================================

    function normalizarFecha(fecha) {

        if (!fecha) return "";

        if (fecha instanceof Date) {
            return fecha.toISOString().slice(0, 10);
        }

        return String(fecha).slice(0, 10);
    }

    function formatoFecha(fecha) {

        const fechaNormalizada = normalizarFecha(fecha);

        if (!fechaNormalizada) return "";

        const [anio, mes, dia] = fechaNormalizada.split("-");

        return `${dia}/${mes}/${anio}`;
    }

    // ==========================================
    // FORMATEAR HORAS
    // ==========================================

    function formatoHora(hora) {

        if (!hora) return "No indicado";

        const partes = String(hora).split(":");

        const horas = Number(partes[0]);
        const minutos = Number(partes[1]);

        if (Number.isNaN(horas) || Number.isNaN(minutos)) {
            return hora;
        }

        return new Date(2000, 0, 1, horas, minutos)
            .toLocaleTimeString("es-PE", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true
            });
    }

    // ==========================================
    // OBTENER DÍA DE LA SEMANA
    // ==========================================

    function obtenerDia(fecha) {

        const dias = [
            "Domingo", "Lunes", "Martes", "Miércoles",
            "Jueves", "Viernes", "Sábado"
        ];

        const [anio, mes, dia] = fecha.split("-").map(Number);

        return dias[new Date(anio, mes - 1, dia).getDay()];
    }

    // ==========================================
    // CONSULTAR REGISTROS DESDE MYSQL
    // ==========================================

    async function obtenerRegistros() {

        try {

            const respuesta = await fetch(API_URL);

            if (!respuesta.ok) {
                throw new Error("No se pudieron consultar los registros.");
            }

            const datos = await respuesta.json();

            registros = datos.map(registro => ({

                id: registro.id_registro,
                fecha: normalizarFecha(registro.fecha),
                dia: registro.dia,
                hora: registro.hora,
                tipo: registro.tipo_movimiento,
                persona: registro.persona_empresa,
                detalle: registro.detalle_registro

            }));

            mostrarRegistros();

        } catch (error) {

            console.error("Error al obtener registros:", error);

            tabla.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-message">
                        Error al conectar con el servidor.
                    </td>
                </tr>
            `;

            alert("No se pudieron cargar los registros desde MySQL.");

        }
    }

    // ==========================================
    // CARGAR TIPOS DE MOVIMIENTO
    // ==========================================

    function cargarTipos() {

        const seleccionActual = filtroTipo.value;

        const tipos = [
            ...new Set(registros.map(r => r.tipo))
        ].sort();

        filtroTipo.innerHTML =
            '<option value="">Todos los movimientos</option>';

        tipos.forEach(tipo => {

            const opcion = document.createElement("option");

            opcion.value = tipo;
            opcion.textContent = tipo;

            filtroTipo.appendChild(opcion);

        });

        filtroTipo.value = tipos.includes(seleccionActual)
            ? seleccionActual
            : "";

        const datalist = document.getElementById("tiposMovimiento");

        if (datalist) {

            datalist.innerHTML = "";

            tipos.forEach(tipo => {

                const opcion = document.createElement("option");

                opcion.value = tipo;

                datalist.appendChild(opcion);

            });

        }
    }

    // ==========================================
    // CREAR CELDAS
    // ==========================================

    function crearCelda(fila, texto) {

        const celda = document.createElement("td");

        celda.textContent = texto || "";

        fila.appendChild(celda);

    }

    // ==========================================
    // MOSTRAR REGISTROS
    // ==========================================

    function mostrarRegistros() {

        const texto = buscador.value.toLowerCase().trim();
        const fecha = filtroFecha.value;
        const tipo = filtroTipo.value;

        const filtrados = registros.filter(registro => {

            const contenido = [

                registro.fecha,
                registro.dia,
                formatoHora(registro.hora),
                registro.tipo,
                registro.persona,
                registro.detalle

            ].join(" ").toLowerCase();

            return (

                contenido.includes(texto) &&
                (!fecha || registro.fecha === fecha) &&
                (!tipo || registro.tipo === tipo)

            );

        });

        tabla.innerHTML = "";

        filtrados.forEach(registro => {

            const fila = document.createElement("tr");

            crearCelda(fila, formatoFecha(registro.fecha));
            crearCelda(fila, registro.dia);
            crearCelda(fila, formatoHora(registro.hora));
            crearCelda(fila, registro.tipo);
            crearCelda(fila, registro.persona);
            crearCelda(fila, registro.detalle);

            tabla.appendChild(fila);

        });

        if (filtrados.length === 0) {

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 6;
            celda.textContent = "No se encontraron registros.";
            celda.className = "empty-message";

            fila.appendChild(celda);
            tabla.appendChild(fila);

        }

        totalRegistros.textContent = registros.length;

        registrosVisibles.textContent =
            `${filtrados.length} de ${registros.length} registros`;

        const fechas = registros
            .map(r => r.fecha)
            .filter(Boolean)
            .sort();

        fechaInicial.textContent =
            fechas.length ? formatoFecha(fechas[0]) : "—";

        fechaFinal.textContent =
            fechas.length ? formatoFecha(fechas[fechas.length - 1]) : "—";

        cargarTipos();

    }

    // ==========================================
    // ABRIR Y CERRAR FORMULARIO
    // ==========================================

    function abrirModal() {

        modal.classList.add("show");

        document.getElementById("nuevaFecha").value =
            new Date().toLocaleDateString("en-CA");

    }

    function cerrarModal() {

        modal.classList.remove("show");

        form.reset();

    }

    document.getElementById("btnNuevoRegistro")
        .addEventListener("click", abrirModal);

    document.getElementById("btnCerrarModal")
        .addEventListener("click", cerrarModal);

    document.getElementById("btnCancelar")
        .addEventListener("click", cerrarModal);

    modal.addEventListener("click", event => {

        if (event.target === modal) {
            cerrarModal();
        }

    });

    // ==========================================
    // GUARDAR REGISTRO EN MYSQL
    // ==========================================

    form.addEventListener("submit", async event => {

        event.preventDefault();

        const fecha = document.getElementById("nuevaFecha").value;

        const horaValor = document.getElementById("nuevaHora").value;

        const nuevo = {

            fecha,

            dia: obtenerDia(fecha),

            hora: horaValor || null,

            tipo_movimiento:
                document.getElementById("nuevoTipo").value.trim(),

            persona_empresa:
                document.getElementById("nuevaPersona").value.trim()
                || "No indicado",

            detalle_registro:
                document.getElementById("nuevoDetalle").value.trim()

        };

        try {

            const respuesta = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(nuevo)

            });

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    resultado.mensaje || "No se pudo guardar el registro."
                );
            }

            cerrarModal();

            await obtenerRegistros();

            alert("Registro guardado correctamente en MySQL.");

        } catch (error) {

            console.error("Error al guardar registro:", error);

            alert(error.message || "Error al guardar el registro.");

        }

    });

    // ==========================================
    // FILTROS
    // ==========================================

    buscador.addEventListener("input", mostrarRegistros);

    filtroFecha.addEventListener("change", mostrarRegistros);

    filtroTipo.addEventListener("change", mostrarRegistros);

    document.getElementById("btnLimpiarFiltros")
        .addEventListener("click", () => {

            buscador.value = "";
            filtroFecha.value = "";
            filtroTipo.value = "";

            mostrarRegistros();

        });

    // ==========================================
    // INICIALIZAR
    // ==========================================

    obtenerRegistros();

});
