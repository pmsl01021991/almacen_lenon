
import { db } from "./firebase-config.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const coleccionProductos = collection(db, "productos");

// CONSULTAR PRODUCTOS
export async function consultarProductos() {

    const respuesta = await getDocs(coleccionProductos);

    return respuesta.docs.map(documento => ({
        id: documento.id,
        ...documento.data()
    }));
}

// REGISTRAR PRODUCTO
export async function registrarProducto(datos) {

    return await addDoc(coleccionProductos, {
        ...datos,
        fecha_creacion: serverTimestamp(),
        fecha_actualizacion: serverTimestamp()
    });
}

// ACTUALIZAR PRODUCTO
export async function actualizarProducto(id, datos) {

    const referencia = doc(db, "productos", id);

    await updateDoc(referencia, {
        ...datos,
        fecha_actualizacion: serverTimestamp()
    });
}

// ELIMINAR PRODUCTO
export async function eliminarProductoFirestore(id) {

    const referencia = doc(db, "productos", id);

    await deleteDoc(referencia);
}
