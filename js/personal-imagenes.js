// COMPRIMIR IMAGEN
export function comprimirImagen(archivo) {
    return new Promise((resolve, reject) => {
        if (!archivo || !archivo.type.startsWith("image/")) {
            reject(new Error("Selecciona una imagen válida."));
            return;
        }

        const lector = new FileReader();

        lector.onload = () => {
            const imagen = new Image();

            imagen.onload = () => {
                const canvas = document.createElement("canvas");
                const contexto = canvas.getContext("2d");

                const MAXIMO = 900;
                let ancho = imagen.width;
                let alto = imagen.height;

                if (ancho > alto && ancho > MAXIMO) {
                    alto = Math.round(alto * MAXIMO / ancho);
                    ancho = MAXIMO;
                } else if (alto > MAXIMO) {
                    ancho = Math.round(ancho * MAXIMO / alto);
                    alto = MAXIMO;
                }

                canvas.width = ancho;
                canvas.height = alto;

                contexto.drawImage(imagen, 0, 0, ancho, alto);

                let calidad = 0.8;
                let resultado = canvas.toDataURL("image/jpeg", calidad);

                while (resultado.length > 650000 && calidad > 0.3) {
                    calidad -= 0.1;
                    resultado = canvas.toDataURL("image/jpeg", calidad);
                }

                if (resultado.length > 900000) {
                    reject(new Error("La imagen es demasiado pesada."));
                    return;
                }

                resolve(resultado);
            };

            imagen.onerror = () => reject(new Error("No se pudo procesar la imagen."));
            imagen.src = lector.result;
        };

        lector.onerror = () => reject(new Error("No se pudo leer el archivo."));
        lector.readAsDataURL(archivo);
    });
}

// MOSTRAR VISTA PREVIA
export function mostrarVistaPrevia(contenedor, imagen) {
    contenedor.innerHTML = "";

    if (!imagen) return;

    const img = document.createElement("img");
    img.src = imagen;
    img.alt = "Foto del personal";

    contenedor.appendChild(img);
}