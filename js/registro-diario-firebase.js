import { db } from "./firebase-config.js";
import { collection, getDocs, addDoc, updateDoc, doc, serverTimestamp} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

// CONSULTAR REGISTROS
export async function consultarRegistrosFirestore() {

    const consulta = collection(db, "registro_diario");
    const respuesta = await getDocs(consulta);

    return respuesta.docs.map(documento => {

        const registro = documento.data();

        return {
            id: documento.id,
            fecha: registro.fecha,
            dia: registro.dia,
            hora: registro.hora,
            tipo: registro.tipo_movimiento,
            persona: registro.persona_empresa,
            detalle: registro.detalle_registro
        };

    });

}

// GUARDAR REGISTRO
export async function guardarRegistroFirestore(registro) {

    const nuevo = {
        ...registro,
        fecha_creacion: serverTimestamp()
    };

    return await addDoc(
        collection(db, "registro_diario"),
        nuevo
    );

}

// ACTUALIZAR REGISTRO EXISTENTE
export async function actualizarRegistroFirestore(id, datos) {

    const referencia = doc(db, "registro_diario", id);

    await updateDoc(referencia, datos);

}
