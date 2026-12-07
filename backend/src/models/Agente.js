const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");

const colecao = "agentes";

const CAMPOS_EDITAVEIS = ["nome", "cnpj", "endereco", "tipo"];

class Agente {
  static async listarTodos() {
    const db = getDB();
    return await db.collection(colecao).find().toArray();
  }

  static async buscarPorId(id) {
    const db = getDB();

    return await db.collection(colecao).findOne({ _id: new ObjectId(id) });
  }

  static async buscarPorUsuario(usuarioId) {
    const db = getDB();

    return await db.collection(colecao).findOne({ usuarioId });
  }

  static async buscarPorCnpj(cnpj) {
    const db = getDB();

    return await db.collection(colecao).findOne({ cnpj });
  }

  static async criar(dados) {
    const db = getDB();

    return await db.collection(colecao).insertOne(dados);
  }

  static async atualizarPorUsuario(usuarioId, dados) {
    const db = getDB();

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

module.exports = Agente;
