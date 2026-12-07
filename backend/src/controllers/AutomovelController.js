
const Automovel = require("../models/Automovel");

class AutomovelController {
  static async listar(req, res) {
    try {
      const automoveis = await Automovel.listarTodos();
      return res.status(200).json(automoveis);
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao listar automóveis."
      });
    }
  }

  static async buscar(req, res) {
    try {
      const automovel = await Automovel.buscarPorId(req.params.id);

      if (!automovel) {
        return res.status(404).json({
          mensagem: "Automóvel não encontrado."
        });
      }

      return res.status(200).json(automovel);
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao buscar automóvel."
      });
    }
  }

  static async criar(req, res) {
    try {
      const {
        marca,
        modelo,
        ano,
        placa,
        matricula,
        proprietario
      } = req.body;

      if (!marca || !modelo || !ano || !placa || !matricula || !proprietario) {
        return res.status(400).json({
          mensagem: "Preencha todos os campos."
        });
      }

      if (!["cliente", "empresa", "banco"].includes(proprietario.tipo)) {
        return res.status(400).json({
          mensagem: "Tipo de proprietário inválido."
        });
      }

      const resultado = await Automovel.criar({
        marca,
        modelo,
        ano: Number(ano),
        placa,
        matricula,
        proprietario
      });

      return res.status(201).json({
        mensagem: "Automóvel cadastrado com sucesso!",
        id: resultado.insertedId
      });
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao cadastrar automóvel."
      });
    }
  }

  static async atualizar(req, res) {
    try {
      const resultado = await Automovel.atualizar(
        req.params.id,
        req.body
      );

      if (resultado.matchedCount === 0) {
        return res.status(404).json({
          mensagem: "Automóvel não encontrado."
        });
      }

      return res.status(200).json({
        mensagem: "Automóvel atualizado com sucesso!"
      });
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao atualizar automóvel."
      });
    }
  }

  static async excluir(req, res) {
    try {
      const resultado = await Automovel.excluir(req.params.id);

      if (resultado.deletedCount === 0) {
        return res.status(404).json({
          mensagem: "Automóvel não encontrado."
        });
      }

      return res.status(200).json({
        mensagem: "Automóvel excluído com sucesso!"
      });
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao excluir automóvel."
      });
    }
  }
}

module.exports = AutomovelController;
