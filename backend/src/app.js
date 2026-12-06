
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { conectarBanco } = require("./config/database");
const clienteRoutes = require("./routes/clienteRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("API funcionando!");
});

app.use("/api/clientes", clienteRoutes);
app.use("/api/auth", authRoutes);

async function iniciarServidor() {
    await conectarBanco();

    const PORT = process.env.PORT || 3001;

    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
}

iniciarServidor();
