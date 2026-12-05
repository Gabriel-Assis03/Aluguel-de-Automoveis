
const { MongoClient } = require("mongodb");
require("dotenv").config();

const client = new MongoClient(process.env.MONGODB_URI);

let db;

async function conectarBanco() {
    try {
        await client.connect();

        db = client.db("aluguelAuto");

        console.log("MongoDB conectado com sucesso!");
    } catch (error) {
        console.error("Erro ao conectar ao MongoDB:", error);
        process.exit(1);
    }
}

function getDB() {
    if (!db) {
        throw new Error("Banco de dados não conectado!");
    }

    return db;
}

module.exports = { conectarBanco, getDB };
