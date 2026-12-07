const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");

const colecao = "contratos";

class Contrato {

    static async criar(dados) {
        const db = getDB();

        return await db.collection(colecao).insertOne({
            pedidoId: dados.pedidoId,
            bancoId: dados.bancoId,
            valorFinanciado: Number(dados.valorFinanciado),
            prazo: Number(dados.prazo),
            situacao: "Ativo",
            dataCriacao: new Date()
        });
    }

    static async listarPorBanco(bancoId) {
        const db = getDB();

        return await db.collection(colecao)
            .find({ bancoId })
            .sort({ dataCriacao: -1 })
            .toArray();
    }

    static async listarPorPedido(pedidoId) {
        const db = getDB();

        return await db.collection(colecao)
            .find({ pedidoId })
            .toArray();
    }

    static async buscarPorId(id) {
        const db = getDB();

        return await db.collection(colecao).findOne({ _id: new ObjectId(id) });
    }

    static async atualizarSituacao(id, situacao) {
        const db = getDB();

        return await db.collection(colecao).updateOne(
            { _id: new ObjectId(id) },
            { $set: { situacao } }
        );
    }
}

module.exports = Contrato;
