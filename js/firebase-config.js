import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCbSy_xOJglrI4ge0xxYnF9vi9dt8Ot18E",
    authDomain: "almacen-lenon.firebaseapp.com",
    projectId: "almacen-lenon",
    storageBucket: "almacen-lenon.firebasestorage.app",
    messagingSenderId: "915696232462",
    appId: "1:915696232462:web:7f08e308d7abe1f803345f"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
