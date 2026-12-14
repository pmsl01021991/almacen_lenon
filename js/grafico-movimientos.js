
class GraficoMovimientos {

    constructor(canvas) {

        this.canvas = canvas;
        this.contexto = canvas.getContext("2d");

    }

    dibujar(datosGrafico) {

        const ancho = this.canvas.clientWidth;
        const alto = this.canvas.clientHeight;

        if (!ancho || !alto || datosGrafico.length === 0) return;

        const escala = window.devicePixelRatio || 1;

        this.canvas.width = ancho * escala;
        this.canvas.height = alto * escala;

        this.contexto.setTransform(escala, 0, 0, escala, 0, 0);
        this.contexto.clearRect(0, 0, ancho, alto);

        const margen = {
            arriba: 25,
            abajo: 55,
            izquierda: 48,
            derecha: 18
        };

        const anchoGrafico = ancho - margen.izquierda - margen.derecha;
        const altoGrafico = alto - margen.arriba - margen.abajo;

        const maximo = Math.max(
            5,
            ...datosGrafico.map(dato => dato.cantidad)
        );

        const paso = Math.max(1, Math.ceil(maximo / 5));
        const maximoEscala = paso * 5;

        this.contexto.font = "11px Arial";
        this.contexto.textAlign = "right";
        this.contexto.textBaseline = "middle";

        for (let i = 0; i <= 5; i++) {

            const valor = i * paso;

            const y = margen.arriba +
                altoGrafico -
                (valor / maximoEscala) * altoGrafico;

            this.contexto.beginPath();
            this.contexto.strokeStyle = "#e8e8e8";
            this.contexto.lineWidth = 1;

            this.contexto.moveTo(margen.izquierda, y);
            this.contexto.lineTo(ancho - margen.derecha, y);
            this.contexto.stroke();

            this.contexto.fillStyle = "#777";

            this.contexto.fillText(
                valor,
                margen.izquierda - 12,
                y
            );

        }

        const espacio = anchoGrafico / datosGrafico.length;

        const anchoBarra = Math.max(
            3,
            Math.min(19, espacio * 0.62)
        );

        datosGrafico.forEach((dato, indice) => {

            const centroX =
                margen.izquierda + indice * espacio + espacio / 2;

            const altura =
                (dato.cantidad / maximoEscala) * altoGrafico;

            const y = margen.arriba + altoGrafico - altura;

            if (dato.cantidad > 0) {

                const gradiente = this.contexto.createLinearGradient(
                    0, y, 0, margen.arriba + altoGrafico
                );

                gradiente.addColorStop(0, "#ed343b");
                gradiente.addColorStop(1, "#b9151b");

                this.contexto.fillStyle = gradiente;

                this.contexto.fillRect(
                    centroX - anchoBarra / 2,
                    y,
                    anchoBarra,
                    altura
                );

                this.contexto.fillStyle = "#333";
                this.contexto.font = "bold 10px Arial";
                this.contexto.textAlign = "center";
                this.contexto.textBaseline = "bottom";

                this.contexto.fillText(
                    dato.cantidad,
                    centroX,
                    y - 5
                );

            }

            this.contexto.fillStyle = "#666";
            this.contexto.font = "9px Arial";
            this.contexto.textAlign = "center";
            this.contexto.textBaseline = "top";

            this.contexto.fillText(
                String(dato.dia).padStart(2, "0"),
                centroX,
                margen.arriba + altoGrafico + 12
            );

        });

        this.contexto.beginPath();
        this.contexto.strokeStyle = "#aaa";
        this.contexto.lineWidth = 1.2;

        this.contexto.moveTo(
            margen.izquierda,
            margen.arriba + altoGrafico
        );

        this.contexto.lineTo(
            ancho - margen.derecha,
            margen.arriba + altoGrafico
        );

        this.contexto.stroke();

    }

}
