const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const fs = require("fs");

const PROJECT_ID = "almacen-lenon";
const COLECCION = "registro_diario";

async function migrarRegistros() {
    try {
        initializeApp({
            credential: applicationDefault(),
            projectId: PROJECT_ID
        });

        const db = getFirestore();

        // Leer archivo JSON exportado desde DBeaver
        const rutaArchivo = process.argv[2];

        if (!rutaArchivo || !fs.existsSync(rutaArchivo)) {
            throw new Error("No se encontró el archivo JSON. Indica su ruta.");
        }

        const contenido = JSON.parse(
            fs.readFileSync(rutaArchivo, "utf8")
        );

        const registros = contenido.registro_diario;

        if (!Array.isArray(registros) || registros.length === 0) {
            throw new Error("El archivo no contiene registros válidos.");
        }

        // Comprobar que los identificadores sean válidos
        const ids = new Set();

        for (const registro of registros) {
            if (!Number.isInteger(registro.id_registro)) {
                throw new Error("Se encontró un identificador inválido.");
            }

            if (ids.has(registro.id_registro)) {
                throw new Error(
                    `ID duplicado: ${registro.id_registro}`
                );
            }

            ids.add(registro.id_registro);
        }

        const coleccion = db.collection(COLECCION);

        // Consultar documentos que ya existen
        const existentes = await coleccion.get();

        const idsExistentes = new Set(
            existentes.docs.map(doc => doc.id)
        );

        let lote = db.batch();
        let operaciones = 0;
        let importados = 0;
        let omitidos = 0;

        for (const registro of registros) {
            const idDocumento = String(registro.id_registro);

            // No sobrescribir documentos existentes
            if (idsExistentes.has(idDocumento)) {
                omitidos++;
                continue;
            }

            const referencia = coleccion.doc(idDocumento);

            // Conservar los campos y valores originales
            lote.set(referencia, registro);

            operaciones++;
            importados++;

            // Firestore admite hasta 500 operaciones por lote
            if (operaciones === 450) {
                await lote.commit();

                lote = db.batch();
                operaciones = 0;

                console.log(`Importados: ${importados}`);
            }
        }

        // Guardar las operaciones restantes
        if (operaciones > 0) {
            await lote.commit();
        }

        console.log("\n========== RESULTADO ==========");
        console.log("Registros del archivo:", registros.length);
        console.log("Registros importados:", importados);
        console.log("Registros omitidos:", omitidos);
        console.log("Colección:", COLECCION);
        console.log("Proyecto:", PROJECT_ID);
        console.log("================================");

        // Verificar cantidad final
        const verificacion = await coleccion.get();

        console.log(
            "Documentos encontrados en Firestore:",
            verificacion.size
        );

        console.log("\nMigración finalizada.");

    } catch (error) {
        console.error("\nError durante la migración:", error.message);
        process.exitCode = 1;
    }
}

migrarRegistros();
