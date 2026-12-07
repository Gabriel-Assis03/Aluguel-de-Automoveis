
const { getDB } = require("../config/database");
const { ObjectId } = require("mongodb");

const colecao = "pedidos";

class Pedido {
    static async criar(dados) {
        const db = getDB();

        return await db.collection(colecao).insertOne(dados);
    }

    static async listarPorCliente(clienteId) {
        const db = getDB();

        return await db.collection(colecao)
            .find({ clienteId })
            .toArray();
    }

    static async listarPendentes() {
        const db = getDB();

        return await db.collection(colecao)
            .find({ status: "Em análise" })
            .toArray();
    }

    static async buscarPorId(id) {
        const db = getDB();

        return await db.collection(colecao).findOne({
            _id: new ObjectId(id)
        });
    }

    static async atualizarStatus(id, status, agenteId = null, parecer = null) {
        const db = getDB();

        const atualizacao = {
            status,
            dataAvaliacao: new Date()
        };

        if (agenteId) atualizacao.agenteId = agenteId;
        if (parecer) atualizacao.parecer = parecer;

        return await db.collection(colecao).updateOne(
            { _id: new ObjectId(id) },
            { $set: atualizacao }
        );
    }

    static async atualizarDadosCliente(id, usuarioId, dados) {
        const db = getDB();

        return await db.collection(colecao).updateOne(
            {
                _id: new ObjectId(id),
                usuarioId,
                status: "Em análise"
            },
            {
                $set: {
                    automovelId: dados.automovelId,
                    dataInicio: dados.dataInicio,
                    dataFim: dados.dataFim
                }
            }
        );
    }

    static async listarAprovados() {
        const db = getDB();

        return await db.collection(colecao)
            .find({ status: "Aprovado" })
            .toArray();
    }
}

module.exports = Pedido;
