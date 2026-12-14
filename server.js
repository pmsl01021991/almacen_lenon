
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Mostrar el frontend
app.use(express.static(path.join(__dirname)));

// ==========================================
// CONEXIÓN CON MYSQL
// ==========================================

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// ==========================================
// VERIFICAR CONEXIÓN
// ==========================================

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

// ==========================================
// REGISTRO DIARIO - CONSULTAR
// ==========================================

app.get("/api/registro-diario", async (req, res) => {
    try {
        const [registros] = await db.query(`
            SELECT
                id_registro,
                fecha,
                dia,
                hora,
                tipo_movimiento,
                persona_empresa,
                detalle_registro
            FROM registro_diario
            ORDER BY fecha DESC, id_registro DESC
        `);

        res.json(registros);

    } catch (error) {
        console.error("Error al consultar registros:", error);

        res.status(500).json({
            mensaje: "Error al consultar el registro diario"
        });
    }
});

// ==========================================
// REGISTRO DIARIO - GUARDAR
// ==========================================

app.post("/api/registro-diario", async (req, res) => {
    try {
        const {
            fecha,
            dia,
            hora,
            tipo_movimiento,
            persona_empresa,
            detalle_registro
        } = req.body;

        if (
            !fecha ||
            !dia ||
            !tipo_movimiento ||
            !persona_empresa ||
            !detalle_registro
        ) {
            return res.status(400).json({
                mensaje: "Completa los campos obligatorios"
            });
        }

        const [resultado] = await db.query(
            `INSERT INTO registro_diario
            (fecha, dia, hora, tipo_movimiento, persona_empresa, detalle_registro)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                fecha,
                dia,
                hora || null,
                tipo_movimiento,
                persona_empresa,
                detalle_registro
            ]
        );

        res.status(201).json({
            mensaje: "Registro guardado correctamente",
            id_registro: resultado.insertId
        });

    } catch (error) {
        console.error("Error al guardar registro:", error);

        res.status(500).json({
            mensaje: "Error al guardar el registro"
        });
    }
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(
        `Servidor MEGA ESTRUCTURAS ejecutándose en http://localhost:${PORT}`
    );
});
