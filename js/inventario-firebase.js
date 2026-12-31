import { db } from "./firebase-config.js";
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, serverTimestamp} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const coleccionInventario = collection(db, "inventario");

// CONSULTAR MATERIALES
export async function consultarInventario() {

    const respuesta = await getDocs(coleccionInventario);

    return respuesta.docs.map(documento => ({
        id: documento.id,
        ...documento.data()
    }));
}

// REGISTRAR MATERIAL
export async function registrarMaterial(datos) {

    return await addDoc(coleccionInventario, {
        codigo: datos.codigo.trim(),
        categoria: datos.categoria.trim(),
        material: datos.material.trim(),
        cantidadAnotada: datos.cantidadAnotada || "—",
        unidadAnotada: datos.unidadAnotada || "—",
        estado: "Confirmado",
        observaciones: datos.observaciones.trim() || "—",
        stock: [],
        fecha_creacion: serverTimestamp(),
        fecha_actualizacion: serverTimestamp()
    });
}

// ACTUALIZAR MATERIAL
export async function actualizarMaterial(id, datos) {

    const referencia = doc(db, "inventario", id);

    return await updateDoc(referencia, {
        codigo: datos.codigo.trim(),
        categoria: datos.categoria.trim(),
        material: datos.material.trim(),
        cantidadAnotada: datos.cantidadAnotada || "—",
        unidadAnotada: datos.unidadAnotada || "—",
        observaciones: datos.observaciones.trim() || "—",
        fecha_actualizacion: serverTimestamp()
    });
}

// ELIMINAR MATERIAL
export async function eliminarMaterial(id) {

    const referencia = doc(db, "inventario", id);

    return await deleteDoc(referencia);

}
