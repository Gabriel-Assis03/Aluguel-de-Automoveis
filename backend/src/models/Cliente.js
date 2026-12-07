
const { getDB } = require("../config/database");

class Cliente {
    static async buscarPorUsuario(usuarioId) {
        const db = getDB();

        return await db.collection("clientes").findOne({
            usuarioId
        });
    }

    static async criar(dados) {
        const db = getDB();

        if (dados.vinculosEmpregaticios?.length > 3) {
            throw new Error("Máximo de 3 vínculos empregatícios.");
        }

        return await db.collection("clientes").insertOne(dados);
    }

    static async atualizarPorUsuario(usuarioId, dados) {
        const db = getDB();

        if (dados.vinculosEmpregaticios?.length > 3) {
            throw new Error("Máximo de 3 vínculos empregatícios.");
        }

        delete dados.usuarioId;
        delete dados._id;

        return await db.collection("clientes").updateOne(
            { usuarioId },
            { $set: dados }
        );
    }

    static async excluirPorUsuario(usuarioId) {
        const db = getDB();

        return await db.collection("clientes").deleteOne({
            usuarioId
        });
    }
}

module.exports = Cliente;
