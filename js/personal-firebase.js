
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

const coleccionPersonal = collection(db, "personal");

// CONSULTAR PERSONAL
export async function consultarPersonal() {

    const respuesta = await getDocs(coleccionPersonal);

    return respuesta.docs.map(documento => ({
        id: documento.id,
        ...documento.data()
    }));
}

// REGISTRAR TRABAJADOR
export async function registrarPersonal(datos) {

    return await addDoc(coleccionPersonal, {
        ...datos,
        fecha_creacion: serverTimestamp(),
        fecha_actualizacion: serverTimestamp()
    });
}

// ACTUALIZAR TRABAJADOR
export async function actualizarPersonal(id, datos) {

    const referencia = doc(db, "personal", id);

    await updateDoc(referencia, {
        ...datos,
        fecha_actualizacion: serverTimestamp()
    });
}

// ELIMINAR TRABAJADOR
export async function eliminarPersonalFirestore(id) {

    const referencia = doc(db, "personal", id);

    await deleteDoc(referencia);
}
