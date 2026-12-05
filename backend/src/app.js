
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { conectarBanco } = require("./config/database");

const app = express();

app.use(cors());
app.use(express.json());

// Rota inicial para testar o servidor
app.get("/", (req, res) => {
    res.send("API funcionando!");
});

async function iniciarServidor() {
    await conectarBanco();

    const PORT = process.env.PORT || 3001;

    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
}

iniciarServidor();
