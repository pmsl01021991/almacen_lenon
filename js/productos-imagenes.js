
// COMPRIMIR IMAGEN Y CONVERTIR A BASE64
export function comprimirImagen(archivo) {

    return new Promise((resolve, reject) => {

        const lector = new FileReader();

        lector.onload = () => {

            const imagen = new Image();

            imagen.onload = () => {

                const maximo = 900;

                let ancho = imagen.width;
                let alto = imagen.height;

                if (ancho > alto && ancho > maximo) {

                    alto = Math.round(alto * maximo / ancho);
                    ancho = maximo;

                } else if (alto >= ancho && alto > maximo) {

                    ancho = Math.round(ancho * maximo / alto);
                    alto = maximo;
                }

                const canvas = document.createElement("canvas");

                canvas.width = ancho;
                canvas.height = alto;

                const contexto = canvas.getContext("2d");

                contexto.fillStyle = "#ffffff";
                contexto.fillRect(0, 0, ancho, alto);

                contexto.drawImage(imagen, 0, 0, ancho, alto);

                let calidad = 0.80;

                let resultado = canvas.toDataURL(
                    "image/jpeg",
                    calidad
                );

                while (resultado.length > 650000 && calidad > 0.35) {

                    calidad -= 0.10;

                    resultado = canvas.toDataURL(
                        "image/jpeg",
                        calidad
                    );
                }

                if (resultado.length > 900000) {

                    reject(new Error("La imagen es demasiado pesada."));
                    return;
                }

                resolve(resultado);
            };

            imagen.onerror = reject;
            imagen.src = lector.result;
        };

        lector.onerror = reject;

        lector.readAsDataURL(archivo);
    });
}

// MOSTRAR VISTA PREVIA
export function mostrarVistaPrevia(contenedor, imagen) {

    contenedor.innerHTML = `
        <img src="${imagen}" alt="Vista previa del producto">
    `;
}
