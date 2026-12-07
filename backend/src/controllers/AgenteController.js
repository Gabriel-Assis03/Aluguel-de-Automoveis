
const Agente = require("../models/Agente");

class AgenteController {
  static async listar(req, res) {
    try {
      const agentes = await Agente.listarTodos();
      return res.status(200).json(agentes);
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao listar agentes."
      });
    }
  }

  static async buscar(req, res) {
    try {
      const agente = await Agente.buscarPorId(req.params.id);

      if (!agente) {
        return res.status(404).json({
          mensagem: "Agente não encontrado."
        });
      }

      return res.status(200).json(agente);
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao buscar agente."
      });
    }
  }

  static async criar(req, res) {
    try {
      const { nome, cnpj, endereco, tipo } = req.body;

      if (!nome || !cnpj || !endereco || !tipo) {
        return res.status(400).json({
          mensagem: "Preencha todos os campos."
        });
      }

      if (!["empresa", "banco"].includes(tipo)) {
        return res.status(400).json({
          mensagem: "O tipo deve ser empresa ou banco."
        });
      }

      const resultado = await Agente.criar({
        nome,
        cnpj,
        endereco,
        tipo
      });

      return res.status(201).json({
        mensagem: "Agente cadastrado com sucesso!",
        id: resultado.insertedId
      });
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao cadastrar agente."
      });
    }
  }

  static async atualizar(req, res) {
    try {
      const resultado = await Agente.atualizar(
        req.params.id,
        req.body
      );

      if (resultado.matchedCount === 0) {
        return res.status(404).json({
          mensagem: "Agente não encontrado."
        });
      }

      return res.status(200).json({
        mensagem: "Agente atualizado com sucesso!"
      });
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao atualizar agente."
      });
    }
  }

  static async excluir(req, res) {
    try {
      const resultado = await Agente.excluir(req.params.id);

      if (resultado.deletedCount === 0) {
        return res.status(404).json({
          mensagem: "Agente não encontrado."
        });
      }

      return res.status(200).json({
        mensagem: "Agente excluído com sucesso!"
      });
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao excluir agente."
      });
    }
  }
}

module.exports = AgenteController;
