
const { getDB } = require("../config/database");

class Usuario {

    static async listarPorEmail(email) {
        const db = getDB();

        return await db.collection("usuarios")
            .findOne({ email });
    }

    static async criar(dados) {
        const db = getDB();

        return await db.collection("usuarios")
            .insertOne(dados);
    }

}

module.exports = Usuario;
