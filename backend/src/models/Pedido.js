const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");

const colecao = "pedidos";

// Status que ainda "ocupam" o automóvel ou o cadastro de quem o solicitou.
const STATUS_ATIVOS = ["Em análise", "Aprovado", "Contrato em execução"];

class Pedido {
    static async criar(dados) {
        const db = getDB();

        return await db.collection(colecao).insertOne(dados);
    }

    static async listarPorCliente(clienteId) {
        const db = getDB();

        return await db.collection(colecao)
            .find({ clienteId })
            .sort({ dataCriacao: -1 })
            .toArray();
    }

    static async listarPendentes() {
        const db = getDB();

        return await db.collection(colecao)
            .find({ status: "Em análise" })
            .sort({ dataCriacao: 1 })
            .toArray();
    }

    static async listarAprovados() {
        const db = getDB();

        return await db.collection(colecao)
            .find({ status: "Aprovado" })
            .sort({ dataCriacao: 1 })
            .toArray();
    }

    static async buscarPorId(id) {
        const db = getDB();

        return await db.collection(colecao).findOne({
            _id: new ObjectId(id)
        });
    }

    static async existeAtivoParaAutomovel(automovelId) {
        const db = getDB();

        return !!(await db.collection(colecao).findOne({
            automovelId,
            status: { $in: STATUS_ATIVOS }
        }));
    }

    static async existeAtivoParaCliente(clienteId) {
        const db = getDB();

        return !!(await db.collection(colecao).findOne({
            clienteId,
            status: { $in: STATUS_ATIVOS }
        }));
    }

    // Muda apenas o status. Não mexe nos dados da avaliação financeira.
    // O filtro por status atual evita corrida (ex.: cancelar um pedido já avaliado).
    static async atualizarStatus(id, novoStatus, statusPermitidosAtuais) {
        const db = getDB();

        return await db.collection(colecao).updateOne(
            { _id: new ObjectId(id), status: { $in: statusPermitidosAtuais } },
            { $set: { status: novoStatus, dataUltimaAlteracao: new Date() } }
        );
    }

    // Registra a avaliação financeira e muda o status numa única operação.
    static async registrarAvaliacao(id, status, avaliacao) {
        const db = getDB();

        return await db.collection(colecao).updateOne(
            { _id: new ObjectId(id), status: "Em análise" },
            {
                $set: {
                    status,
                    agenteId: avaliacao.agenteId,
                    avaliacao,
                    dataUltimaAlteracao: new Date()
                }
            }
        );
    }

    static async atualizarDadosCliente(id, clienteId, dados) {
        const db = getDB();

        return await db.collection(colecao).updateOne(
            {
                _id: new ObjectId(id),
                clienteId,
                status: "Em análise"
            },
            {
                $set: {
                    automovelId: dados.automovelId,
                    dataInicio: dados.dataInicio,
                    dataFim: dados.dataFim,
                    dataUltimaAlteracao: new Date()
                }
            }
        );
    }
}

module.exports = Pedido;
