
const { getDB } = require("../config/database");
const { ObjectId } = require("mongodb");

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

    static async listarTodos() {
        const db = getDB();
        return await db.collection(colecao).find().toArray();
    }

    static async listarPorPedido(pedidoId) {
        const db = getDB();

        return await db.collection(colecao)
            .find({ pedidoId })
            .toArray();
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
