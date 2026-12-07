const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");

const colecao = "automoveis";

const CAMPOS_EDITAVEIS = ["marca", "modelo", "ano", "placa", "matricula"];

class Automovel {
  static async listarTodos() {
    const db = getDB();
    return await db.collection(colecao).find().toArray();
  }

  // Automóveis cujo proprietário é o cliente/agente informado.
  static async listarPorProprietario(tipoPerfil, proprietarioId) {
    const db = getDB();
    const filtro = tipoPerfil === "cliente"
      ? { "proprietario.tipo": "cliente", "proprietario.id": proprietarioId }
      : { "proprietario.tipo": { $in: ["empresa", "banco"] }, "proprietario.id": proprietarioId };

    return await db.collection(colecao).find(filtro).toArray();
  }

  static async buscarPorId(id) {
    const db = getDB();

    return await db.collection(colecao).findOne({ _id: new ObjectId(id) });
  }

  static async buscarPorPlaca(placa) {
    const db = getDB();

    return await db.collection(colecao).findOne({ placa });
  }

  static async criar(dados) {
    const db = getDB();

    return await db.collection(colecao).insertOne(dados);
  }

  static async atualizar(id, dados) {
    const db = getDB();

    const alteracoes = {};
    for (const campo of CAMPOS_EDITAVEIS) {
      if (dados[campo] !== undefined) alteracoes[campo] = dados[campo];
    }

    return await db.collection(colecao).updateOne(
      { _id: new ObjectId(id) },
      { $set: alteracoes }
    );
  }

  static async excluir(id) {
    const db = getDB();

    return await db.collection(colecao).deleteOne({ _id: new ObjectId(id) });
  }
}

module.exports = Automovel;
