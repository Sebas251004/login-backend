const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

console.log("SERVER CORRECTO CARGADO");

// 🔌 Conexión a MySQL
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "chat_app"
});

db.connect(err => {
    if (err) {
        console.error("Error conexión:", err);
    } else {
        console.log("Conectado a MySQL");
    }
});

// 🌐 Ruta de prueba
app.get("/", (req, res) => {
    res.send("Servidor funcionando");
});

// 🧑‍💻 REGISTER
app.post("/register", async (req, res) => {
    const { nombre, correo, contraseña } = req.body;

    if (!nombre || !correo || !contraseña) {
        return res.status(400).send("Faltan datos");
    }

    try {
        const hash = await bcrypt.hash(contraseña, 10);

        const sql = "INSERT INTO usuarios (nombre, correo, contraseña) VALUES (?, ?, ?)";

        db.query(sql, [nombre, correo, hash], (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).send("Error al registrar usuario");
            }

            res.send("Usuario registrado correctamente");
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error del servidor");
    }
});

// 🔐 LOGIN
app.post("/login", (req, res) => {
    const { correo, contraseña } = req.body;

    if (!correo || !contraseña) {
        return res.status(400).send("Faltan datos");
    }

    const sql = "SELECT * FROM usuarios WHERE correo = ?";

    db.query(sql, [correo], async (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error del servidor");
        }

        if (results.length === 0) {
            return res.status(401).send("Usuario no encontrado");
        }

        const user = results[0];

        const valid = await bcrypt.compare(contraseña, user.contraseña);

        if (!valid) {
            return res.status(401).send("Contraseña incorrecta");
        }

        const token = jwt.sign(
            { id: user.id_usuario },
            "secreto",
            { expiresIn: "1h" }
        );

        res.json({
            mensaje: "Login exitoso",
            token: token
        });
    });
});

// 🚀 Iniciar servidor
app.listen(3000, () => {
    console.log("Servidor corriendo en puerto 3000");
});