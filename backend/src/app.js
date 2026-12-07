
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { conectarBanco } = require("./config/database");
const clienteRoutes = require("./routes/clienteRoutes");
const authRoutes = require("./routes/authRoutes");
const automovelRoutes = require("./routes/automovelRoutes");
const agenteRoutes = require("./routes/agenteRoutes");
const pedidoRoutes = require("./routes/pedidoRoutes");
const contratoRoutes = require("./routes/contratoRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("API funcionando!");
});

app.use("/api/clientes", clienteRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/automoveis", automovelRoutes);
app.use("/api/agentes", agenteRoutes);
app.use("/api/pedidos", pedidoRoutes);
app.use("/api/contratos", contratoRoutes);

// Erros de JSON malformado e outros erros não tratados
app.use((erro, req, res, next) => {
    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({ mensagem: "JSON inválido." });
    }

    console.error(erro);
    return res.status(500).json({ mensagem: "Erro interno do servidor." });
});

async function iniciarServidor() {
    if (!process.env.JWT_SECRET) {
        console.error("Defina JWT_SECRET no arquivo .env");
        process.exit(1);
    }

    await conectarBanco();

    const PORT = process.env.PORT || 3001;

    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
}

iniciarServidor();
