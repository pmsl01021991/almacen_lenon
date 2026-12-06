
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
const path = require("path");

// Mostrar el frontend
app.use(express.static(path.join(__dirname)));

// Conexión con MySQL
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verificar conexión
app.get("/api/estado", async (req, res) => {
    try {
        const [resultado] = await db.query("SELECT 1 AS conexion");

        res.json({
            mensaje: "Servidor conectado correctamente a MySQL",
            conexion: resultado[0].conexion
        });
    } catch (error) {
        console.error("Error de conexión:", error.message);
        res.status(500).json({
            mensaje: "Error al conectar con MySQL"
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor MEGA ESTRUCTURAS ejecutándose en http://localhost:${PORT}`);
});
