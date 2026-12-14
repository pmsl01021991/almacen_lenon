
class CalculoResumen {

    normalizarFecha(fecha) {

        if (!fecha) return "";

        if (fecha instanceof Date) {

            const anio = fecha.getFullYear();
            const mes = String(fecha.getMonth() + 1).padStart(2, "0");
            const dia = String(fecha.getDate()).padStart(2, "0");

            return `${anio}-${mes}-${dia}`;

        }

        return String(fecha).slice(0, 10);

    }

    formatoFecha(fecha) {

        const [anio, mes, dia] = fecha.split("-");

        return `${dia}/${mes}/${anio}`;

    }

    obtenerDia(fecha) {

        const dias = [
            "domingo",
            "lunes",
            "martes",
            "miércoles",
            "jueves",
            "viernes",
            "sábado"
        ];

        const [anio, mes, dia] = fecha.split("-").map(Number);

        return dias[new Date(anio, mes - 1, dia).getDay()];

    }

    generarFechas(inicio, fin) {

        const fechas = [];

        const [anioInicio, mesInicio, diaInicio] =
            inicio.split("-").map(Number);

        const [anioFin, mesFin, diaFin] =
            fin.split("-").map(Number);

        const fechaActual = new Date(
            anioInicio, mesInicio - 1, diaInicio
        );

        const fechaFinal = new Date(
            anioFin, mesFin - 1, diaFin
        );

        while (fechaActual <= fechaFinal) {

            const anio = fechaActual.getFullYear();

            const mes = String(
                fechaActual.getMonth() + 1
            ).padStart(2, "0");

            const dia = String(
                fechaActual.getDate()
            ).padStart(2, "0");

            fechas.push(`${anio}-${mes}-${dia}`);

            fechaActual.setDate(fechaActual.getDate() + 1);

        }

        return fechas;

    }

    contarRegistros(registros, inicio, fin) {

        const conteo = {};

        registros.forEach(registro => {

            const fecha = this.normalizarFecha(registro.fecha);

            if (fecha >= inicio && fecha <= fin) {

                conteo[fecha] = (conteo[fecha] || 0) + 1;

            }

        });

        return conteo;

    }

}
