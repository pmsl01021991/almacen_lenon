
export class RegistroDiarioTabla {

    constructor(registro) {
        this.registro = registro;
    }

    normalizarFecha(fecha) {

        if (!fecha) return "";

        if (fecha instanceof Date) {
            return fecha.toISOString().slice(0, 10);
        }

        return String(fecha).slice(0, 10);
    }

    formatoFecha(fecha) {

        const normalizada = this.normalizarFecha(fecha);

        if (!normalizada) return "";

        const [anio, mes, dia] = normalizada.split("-");

        return `${dia}/${mes}/${anio}`;
    }

    formatoHora(hora) {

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

    obtenerMinutos(hora) {

        if (!hora) return -1;

        const partes = String(hora).split(":");

        const horas = Number(partes[0]);
        const minutos = Number(partes[1]);

        if (Number.isNaN(horas) || Number.isNaN(minutos)) {
            return -1;
        }

        return horas * 60 + minutos;
    }

    ordenarRegistros(registros) {

        return [...registros].sort((a, b) => {

            const fechaA = this.normalizarFecha(a.fecha);
            const fechaB = this.normalizarFecha(b.fecha);

            const comparacionFecha = fechaB.localeCompare(fechaA);

            if (comparacionFecha !== 0) {
                return comparacionFecha;
            }

            return this.obtenerMinutos(b.hora) -
                   this.obtenerMinutos(a.hora);
        });
    }

    cargarTipos() {

        const registro = this.registro;
        const seleccionActual = registro.filtroTipo.value;

        const tipos = [
            ...new Set(registro.registros.map(r => r.tipo))
        ].sort();

        registro.filtroTipo.innerHTML =
            '<option value="">Todos los movimientos</option>';

        tipos.forEach(tipo => {

            const opcion = document.createElement("option");

            opcion.value = tipo;
            opcion.textContent = tipo;

            registro.filtroTipo.appendChild(opcion);
        });

        registro.filtroTipo.value = tipos.includes(seleccionActual)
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

    crearCelda(fila, texto) {

        const celda = document.createElement("td");

        celda.textContent = texto || "";

        fila.appendChild(celda);
    }

    mostrarRegistros() {

        const registro = this.registro;

        const texto = registro.buscador.value.toLowerCase().trim();
        const fecha = registro.filtroFecha.value;
        const tipo = registro.filtroTipo.value;

        const filtrados = registro.registros.filter(item => {

            const contenido = [

                item.fecha,
                item.dia,
                this.formatoHora(item.hora),
                item.tipo,
                item.persona,
                item.detalle

            ].join(" ").toLowerCase();

            return (
                contenido.includes(texto) &&
                (!fecha || item.fecha === fecha) &&
                (!tipo || item.tipo === tipo)
            );
        });

        // Orden descendente: primero el registro más reciente.
        const ordenados = this.ordenarRegistros(filtrados);

        registro.tabla.innerHTML = "";

        ordenados.forEach(item => {

            const fila = document.createElement("tr");

            this.crearCelda(fila, this.formatoFecha(item.fecha));
            this.crearCelda(fila, item.dia);
            this.crearCelda(fila, this.formatoHora(item.hora));
            this.crearCelda(fila, item.tipo);
            this.crearCelda(fila, item.persona);
            this.crearCelda(fila, item.detalle);

            const celdaAcciones = document.createElement("td");

            const botonEditar = document.createElement("button");

            botonEditar.type = "button";
            botonEditar.className = "btn-editar-registro";
            botonEditar.dataset.id = item.id;
            botonEditar.textContent = "Editar";

            celdaAcciones.appendChild(botonEditar);

            fila.appendChild(celdaAcciones);

            registro.tabla.appendChild(fila);
        });

        if (ordenados.length === 0) {

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 7;
            celda.textContent = "No se encontraron registros.";
            celda.className = "empty-message";

            fila.appendChild(celda);
            registro.tabla.appendChild(fila);
        }

        registro.totalRegistros.textContent =
            registro.registros.length;

        registro.registrosVisibles.textContent =
            `${ordenados.length} de ${registro.registros.length} registros`;

        const fechas = registro.registros
            .map(item => this.normalizarFecha(item.fecha))
            .filter(Boolean)
            .sort();

        registro.fechaInicial.textContent =
            fechas.length ? this.formatoFecha(fechas[0]) : "—";

        registro.fechaFinal.textContent =
            fechas.length ? this.formatoFecha(fechas[fechas.length - 1]) : "—";

        this.cargarTipos();
    }

}
