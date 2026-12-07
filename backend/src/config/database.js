const { MongoClient } = require("mongodb");
require("dotenv").config();

const client = new MongoClient(process.env.MONGODB_URI);

let db;

async function conectarBanco() {
    try {
        await client.connect();

        db = client.db(process.env.MONGODB_DB || "aluguelAuto");

        // Índices únicos que sustentam regras de negócio.
        // Se já existirem dados duplicados de versões antigas, apenas avisa.
        await garantirIndice("usuarios", { email: 1 });
        await garantirIndice("clientes", { usuarioId: 1 });
        await garantirIndice("clientes", { cpf: 1 });
        await garantirIndice("agentes", { usuarioId: 1 }, {
            partialFilterExpression: { usuarioId: { $type: "string" } }
        });
        await garantirIndice("agentes", { cnpj: 1 });
        await garantirIndice("automoveis", { placa: 1 });
        await garantirIndice("contratos", { pedidoId: 1 });

        console.log("MongoDB conectado com sucesso!");
    } catch (error) {
        console.error("Erro ao conectar ao MongoDB:", error);
        process.exit(1);
    }
}

async function garantirIndice(colecao, chaves, opcoes = {}) {
    try {
        await db.collection(colecao).createIndex(chaves, { unique: true, ...opcoes });
    } catch (erro) {
        console.warn(
            `Aviso: não foi possível criar índice único em ${colecao} ` +
            `(${Object.keys(chaves).join(", ")}): ${erro.message}`
        );
    }
}

function getDB() {
    if (!db) {
        throw new Error("Banco de dados não conectado!");
    }

    return db;
}

module.exports = { conectarBanco, getDB };
