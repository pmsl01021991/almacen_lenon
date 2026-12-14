
class Resumen {

    constructor() {

        this.API_URL = "/api/registro-diario";

        this.registros = [];

        this.calculos = new CalculoResumen();

        this.fechaInicialInput =
            document.getElementById("fechaInicialResumen");

        this.fechaFinalInput =
            document.getElementById("fechaFinalResumen");

        this.btnActualizar =
            document.getElementById("btnActualizarResumen");

        this.tabla =
            document.getElementById("tablaResumen");

        this.totalPeriodo =
            document.getElementById("totalPeriodo");

        this.totalTabla =
            document.getElementById("totalTabla");

        this.textoPeriodo =
            document.getElementById("textoPeriodo");

        this.cantidadDias =
            document.getElementById("cantidadDias");

    }

    async obtenerRegistros() {

        try {

            const respuesta = await fetch(this.API_URL);

            if (!respuesta.ok) {
                throw new Error("No se pudieron consultar los registros.");
            }

            const datos = await respuesta.json();

            if (!Array.isArray(datos)) {
                throw new Error("La respuesta del servidor no es válida.");
            }

            this.registros = datos.map(registro => ({

                id: registro.id_registro,
                fecha: this.calculos.normalizarFecha(registro.fecha),
                dia: registro.dia,
                tipo: registro.tipo_movimiento,
                persona: registro.persona_empresa,
                detalle: registro.detalle_registro

            }));

            return true;

        } catch (error) {

            console.error("Error al obtener registros:", error);

            this.tabla.innerHTML = `
                <tr>
                    <td colspan="3">
                        Error al conectar con el servidor.
                    </td>
                </tr>
            `;

            this.totalPeriodo.textContent = "0";
            this.totalTabla.textContent = "0";
            this.cantidadDias.textContent = "0 días";

            return false;

        }

    }

    agregarCelda(fila, contenido) {

        const celda = document.createElement("td");

        celda.textContent = contenido;

        fila.appendChild(celda);

    }

    actualizarResumen() {

        const inicio = this.fechaInicialInput.value;
        const fin = this.fechaFinalInput.value;

        this.tabla.innerHTML = "";

        if (!inicio || !fin) {

            alert("Selecciona ambas fechas.");
            return;

        }

        if (inicio > fin) {

            alert("La fecha inicial no puede ser posterior a la fecha final.");
            return;

        }

        const conteo = this.calculos.contarRegistros(
            this.registros,
            inicio,
            fin
        );

        const fechas = this.calculos.generarFechas(inicio, fin);

        let total = 0;

        fechas.forEach(fecha => {

            const cantidad = conteo[fecha] || 0;

            total += cantidad;

            const fila = document.createElement("tr");

            this.agregarCelda(
                fila,
                this.calculos.formatoFecha(fecha)
            );

            this.agregarCelda(
                fila,
                this.calculos.obtenerDia(fecha)
            );

            this.agregarCelda(fila, cantidad);

            this.tabla.appendChild(fila);

        });

        this.totalPeriodo.textContent = total;
        this.totalTabla.textContent = total;

        this.textoPeriodo.textContent =
            `${this.calculos.formatoFecha(inicio)} al ${this.calculos.formatoFecha(fin)}`;

        this.cantidadDias.textContent =
            `${fechas.length} ${fechas.length === 1 ? "día" : "días"}`;

    }

    inicializarFechas() {

        if (this.registros.length > 0) {

            const fechas = this.registros
                .map(registro => registro.fecha)
                .filter(Boolean)
                .sort();

            this.fechaFinalInput.value = fechas[fechas.length - 1];

        } else {

            this.fechaFinalInput.value =
                this.fechaInicialInput.value;

        }

    }

    configurarEventos() {

        this.btnActualizar.addEventListener("click", () => {
            this.actualizarResumen();
        });

        this.fechaInicialInput.addEventListener("change", () => {
            this.actualizarResumen();
        });

        this.fechaFinalInput.addEventListener("change", () => {
            this.actualizarResumen();
        });

    }

    async iniciar() {

        this.configurarEventos();

        const conectado = await this.obtenerRegistros();

        if (conectado) {

            this.inicializarFechas();

            this.actualizarResumen();

        }

    }

}

document.addEventListener("DOMContentLoaded", () => {

    const resumen = new Resumen();

    resumen.iniciar();

});
