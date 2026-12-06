
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");

class Cliente {

    static async listar() {
        const db = getDB();

        return await db.collection("clientes")
            .find()
            .toArray();
    }

    static async buscarPorId(id) {
        const db = getDB();

        if (!ObjectId.isValid(id)) {
            return null;
        }

        return await db.collection("clientes")
            .findOne({ _id: new ObjectId(id) });
    }

    static async criar(dados) {
        const db = getDB();

        return await db.collection("clientes")
            .insertOne(dados);
    }

    static async atualizar(id, dados) {
        const db = getDB();

        if (!ObjectId.isValid(id)) {
            return null;
        }

        return await db.collection("clientes")
            .updateOne(
                { _id: new ObjectId(id) },
                { $set: dados }
            );
    }

    static async excluir(id) {
        const db = getDB();

        if (!ObjectId.isValid(id)) {
            return null;
        }

        return await db.collection("clientes")
            .deleteOne({ _id: new ObjectId(id) });
    }
}

module.exports = Cliente;
