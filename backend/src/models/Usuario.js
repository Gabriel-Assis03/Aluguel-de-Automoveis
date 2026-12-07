const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");

const colecao = "usuarios";

class Usuario {

    static async listarPorEmail(email) {
        const db = getDB();

        return await db.collection(colecao).findOne({ email });
    }

    static async buscarPorId(id) {
        const db = getDB();

        return await db.collection(colecao).findOne({ _id: new ObjectId(id) });
    }

    static async criar(dados) {
        const db = getDB();

        return await db.collection(colecao).insertOne(dados);
    }

    static async atualizarSenha(id, senhaHash) {
        const db = getDB();

        return await db.collection(colecao).updateOne(
            { _id: new ObjectId(id) },
            { $set: { senha: senhaHash } }
        );
    }

    static async excluir(id) {
        const db = getDB();

        return await db.collection(colecao).deleteOne({ _id: new ObjectId(id) });
    }
}

module.exports = Usuario;
