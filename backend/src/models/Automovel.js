
const { getDB } = require("../config/database");

const colecao = "automoveis";

class Automovel {
  static async listarTodos() {
    const db = getDB();
    return await db.collection(colecao).find().toArray();
  }

  static async buscarPorId(id) {
    const db = getDB();
    const { ObjectId } = require("mongodb");

    return await db.collection(colecao).findOne({
      _id: new ObjectId(id)
    });
  }

  static async criar(dados) {
    const db = getDB();

    return await db.collection(colecao).insertOne(dados);
  }

  static async atualizar(id, dados) {
    const db = getDB();
    const { ObjectId } = require("mongodb");

    return await db.collection(colecao).updateOne(
      { _id: new ObjectId(id) },
      { $set: dados }
    );
  }

  static async excluir(id) {
    const db = getDB();
    const { ObjectId } = require("mongodb");

    return await db.collection(colecao).deleteOne({
      _id: new ObjectId(id)
    });
  }
}

module.exports = Automovel;
