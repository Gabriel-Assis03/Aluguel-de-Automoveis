const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");

const colecao = "clientes";

// Campos que o próprio cliente pode alterar.
const CAMPOS_EDITAVEIS = [
    "nome", "cpf", "rg", "endereco", "profissao", "vinculosEmpregaticios"
];

class Cliente {
    static async buscarPorUsuario(usuarioId) {
        const db = getDB();

        return await db.collection(colecao).findOne({ usuarioId });
    }

    static async buscarPorId(id) {
        const db = getDB();

        return await db.collection(colecao).findOne({ _id: new ObjectId(id) });
    }

    static async buscarPorCpf(cpf) {
        const db = getDB();

        return await db.collection(colecao).findOne({ cpf });
    }

    static async criar(dados) {
        const db = getDB();

        if (dados.vinculosEmpregaticios?.length > 3) {
            throw new Error("Máximo de 3 vínculos empregatícios.");
        }

        return await db.collection(colecao).insertOne(dados);
    }

    static async atualizarPorUsuario(usuarioId, dados) {
        const db = getDB();

        if (dados.vinculosEmpregaticios?.length > 3) {
            throw new Error("Máximo de 3 vínculos empregatícios.");
        }

        const alteracoes = {};
        for (const campo of CAMPOS_EDITAVEIS) {
            if (dados[campo] !== undefined) alteracoes[campo] = dados[campo];
        }

        return await db.collection(colecao).updateOne(
            { usuarioId },
            { $set: alteracoes }
        );
    }

    static async excluirPorUsuario(usuarioId) {
        const db = getDB();

        return await db.collection(colecao).deleteOne({ usuarioId });
    }
}

module.exports = Cliente;
