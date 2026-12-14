
class Movimientos {

    constructor() {

        this.API_URL = "/api/registro-diario";

        this.registros = [];
        this.datosGrafico = [];

        this.selectorMes = document.getElementById("mesConsultar");
        this.canvas = document.getElementById("graficoMovimientos");
        this.tabla = document.getElementById("tablaFlujo");

        this.totalMovimientos = document.getElementById("totalMovimientos");
        this.diasActividad = document.getElementById("diasActividad");
        this.maximoDiario = document.getElementById("maximoDiario");
        this.fechaMaxima = document.getElementById("fechaMaxima");
        this.tituloGrafico = document.getElementById("tituloGrafico");
        this.totalTabla = document.getElementById("totalTablaFlujo");

        this.grafico = new GraficoMovimientos(this.canvas);

    }

    normalizarFecha(fecha) {

        if (!fecha) return "";

        return String(fecha).slice(0, 10);

    }

    async obtenerRegistros() {

        try {

            const respuesta = await fetch(this.API_URL);

            if (!respuesta.ok) {
                throw new Error("No se pudieron consultar los registros.");
            }

            const datos = await respuesta.json();

            this.registros = datos.map(registro => ({

                id: registro.id_registro,
                fecha: this.normalizarFecha(registro.fecha),
                dia: registro.dia,
                tipo: registro.tipo_movimiento

            }));

            this.actualizarFlujo();

        } catch (error) {

            console.error("Error al obtener movimientos:", error);

            this.tabla.innerHTML = `
                <tr>
                    <td colspan="3" class="empty-message">
                        Error al conectar con el servidor.
                    </td>
                </tr>
            `;

            alert("No se pudieron cargar los movimientos desde MySQL.");

        }

    }

    formatoFecha(fecha) {

        const [anio, mes, dia] = fecha.split("-");

        return `${dia}/${mes}/${anio}`;

    }

    obtenerDia(fecha) {

        const dias = [
            "domingo", "lunes", "martes", "miércoles",
            "jueves", "viernes", "sábado"
        ];

        const [anio, mes, dia] = fecha.split("-").map(Number);

        return dias[new Date(anio, mes - 1, dia).getDay()];

    }

    crearCelda(fila, texto) {

        const celda = document.createElement("td");

        celda.textContent = texto;

        fila.appendChild(celda);

    }

    generarDatosMensuales(mesSeleccionado) {

        const [anio, mes] = mesSeleccionado.split("-").map(Number);

        const cantidadDias = new Date(anio, mes, 0).getDate();

        const conteo = {};

        this.registros.forEach(registro => {

            if (registro.fecha.startsWith(mesSeleccionado)) {

                conteo[registro.fecha] =
                    (conteo[registro.fecha] || 0) + 1;

            }

        });

        const datos = [];

        for (let dia = 1; dia <= cantidadDias; dia++) {

            const fecha =
                `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

            datos.push({

                fecha,
                dia,
                nombreDia: this.obtenerDia(fecha),
                cantidad: conteo[fecha] || 0

            });

        }

        return datos;

    }

    actualizarFlujo() {

        const mes = this.selectorMes.value;

        if (!mes) return;

        this.datosGrafico = this.generarDatosMensuales(mes);

        this.tabla.innerHTML = "";

        let total = 0;
        let diasConActividad = 0;

        let mayor = null;

        this.datosGrafico.forEach(dato => {

            total += dato.cantidad;

            if (dato.cantidad > 0) {
                diasConActividad++;
            }

            if (!mayor || dato.cantidad > mayor.cantidad) {
                mayor = dato;
            }

            const fila = document.createElement("tr");

            this.crearCelda(fila, this.formatoFecha(dato.fecha));
            this.crearCelda(fila, dato.nombreDia);
            this.crearCelda(fila, dato.cantidad);

            this.tabla.appendChild(fila);

        });

        this.totalMovimientos.textContent = total;
        this.diasActividad.textContent = diasConActividad;

        this.maximoDiario.textContent = mayor ? mayor.cantidad : 0;

        this.fechaMaxima.textContent =
            mayor && mayor.cantidad > 0
                ? this.formatoFecha(mayor.fecha)
                : "Sin registros";

        this.totalTabla.textContent = total;

        const [anio, mesNumero] = mes.split("-").map(Number);

        const nombreMes = new Date(
            anio,
            mesNumero - 1,
            1
        ).toLocaleDateString("es-PE", {
            month: "long",
            year: "numeric"
        });

        this.tituloGrafico.textContent =
            `Movimientos de ${nombreMes}`;

        this.grafico.dibujar(this.datosGrafico);

    }

    configurarEventos() {

        this.selectorMes.addEventListener("change", () => {
            this.actualizarFlujo();
        });

        window.addEventListener("resize", () => {
            this.grafico.dibujar(this.datosGrafico);
        });

    }

    iniciar() {

        this.configurarEventos();
        this.obtenerRegistros();

    }

}

document.addEventListener("DOMContentLoaded", () => {

    const movimientos = new Movimientos();

    movimientos.iniciar();

});
