
const fs = require("fs");
const path = require("path");

const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp({
    credential: applicationDefault(),
    projectId: "almacen-lenon"
});

const db = getFirestore();

async function migrarInventario() {
    try {
        const rutaJSON = path.join(__dirname, "materiales_inventario.json");

        if (!fs.existsSync(rutaJSON)) {
            throw new Error("No se encontró materiales_inventario.json");
        }

        const materiales = JSON.parse(
            fs.readFileSync(rutaJSON, "utf8")
        );

        const coleccion = db.collection("inventario");

        let importados = 0;
        let omitidos = 0;
        let batch = db.batch();
        let operaciones = 0;

        for (const material of materiales) {
            const codigo = material.codigo.trim();

            // Evitar registros duplicados por código
            const existente = await coleccion
                .where("codigo", "==", codigo)
                .limit(1)
                .get();

            if (!existente.empty) {
                console.log(`Omitido: ${codigo} ya existe.`);
                omitidos++;
                continue;
            }

            const documento = coleccion.doc();

            batch.set(documento, {
                codigo,
                categoria: material.categoria.trim(),
                material: material.material.trim(),
                cantidadAnotada: material.cantidadAnotada || "—",
                unidadAnotada: material.unidadAnotada || "—",
                estado: "Confirmado",
                observaciones: "—",
                stock: [],
                fecha_creacion: FieldValue.serverTimestamp(),
                fecha_actualizacion: FieldValue.serverTimestamp()
            });

            operaciones++;
            importados++;

            if (operaciones === 450) {
                await batch.commit();
                batch = db.batch();
                operaciones = 0;
            }
        }

        if (operaciones > 0) {
            await batch.commit();
        }

        console.log("\n========== RESULTADO ==========");
        console.log(`Materiales importados: ${importados}`);
        console.log(`Materiales omitidos: ${omitidos}`);
        console.log(`Total procesados: ${materiales.length}`);
        console.log("================================");

    } catch (error) {
        console.error("Error durante la importación:", error);
    } finally {
        process.exit();
    }
}

migrarInventario();
