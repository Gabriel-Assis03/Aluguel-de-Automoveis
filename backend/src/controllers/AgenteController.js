const Agente = require("../models/Agente");
const Automovel = require("../models/Automovel");
const Contrato = require("../models/Contrato");
const Pedido = require("../models/Pedido");
const { responderErro, somenteDigitos } = require("../utils/erros");

const TIPOS = ["empresa", "banco"];

class AgenteController {

  // GET /api/agentes/me
  static async buscarMeu(req, res) {
    try {
      const agente = await Agente.buscarPorUsuario(req.usuario.id);

      if (!agente) {
        return res.status(404).json({
          mensagem: "Cadastro de agente não encontrado."
        });
      }

      return res.status(200).json(agente);
    } catch (erro) {
      return responderErro(res, erro, "Erro ao buscar agente.");
    }
  }

  // POST /api/agentes
  static async criar(req, res) {
    try {
      const { nome, endereco, tipo } = req.body;
      const cnpj = somenteDigitos(req.body.cnpj);

      if (!nome || !cnpj || !endereco || !tipo) {
        return res.status(400).json({
          mensagem: "Preencha todos os campos."
        });
      }

      if (!TIPOS.includes(tipo)) {
        return res.status(400).json({
          mensagem: "O tipo deve ser empresa ou banco."
        });
      }

      if (cnpj.length !== 14) {
        return res.status(400).json({
          mensagem: "CNPJ deve ter 14 dígitos."
        });
      }

      if (await Agente.buscarPorUsuario(req.usuario.id)) {
        return res.status(409).json({
          mensagem: "Você já possui um cadastro de agente."
        });
      }

      if (await Agente.buscarPorCnpj(cnpj)) {
        return res.status(409).json({
          mensagem: "Já existe um agente cadastrado com este CNPJ."
        });
      }

      const resultado = await Agente.criar({
        usuarioId: req.usuario.id,
        nome: String(nome).trim(),
        cnpj,
        endereco: String(endereco).trim(),
        tipo
      });

      return res.status(201).json({
        mensagem: "Agente cadastrado com sucesso!",
        id: resultado.insertedId
      });
    } catch (erro) {
      return responderErro(res, erro, "Erro ao cadastrar agente.");
    }
  }

  // PUT /api/agentes/me
  static async atualizar(req, res) {
    try {
      const atual = await Agente.buscarPorUsuario(req.usuario.id);

      if (!atual) {
        return res.status(404).json({
          mensagem: "Agente não encontrado."
        });
      }

      const dados = {};

      if (req.body.nome !== undefined) {
        if (!String(req.body.nome).trim()) {
          return res.status(400).json({ mensagem: "Informe o nome." });
        }
        dados.nome = String(req.body.nome).trim();
      }

      if (req.body.endereco !== undefined) {
        if (!String(req.body.endereco).trim()) {
          return res.status(400).json({ mensagem: "Informe o endereço." });
        }
        dados.endereco = String(req.body.endereco).trim();
      }

      if (req.body.cnpj !== undefined) {
        const cnpj = somenteDigitos(req.body.cnpj);

        if (cnpj.length !== 14) {
          return res.status(400).json({ mensagem: "CNPJ deve ter 14 dígitos." });
        }

        if (cnpj !== atual.cnpj && await Agente.buscarPorCnpj(cnpj)) {
          return res.status(409).json({
            mensagem: "Já existe um agente cadastrado com este CNPJ."
          });
        }

        dados.cnpj = cnpj;
      }

      if (req.body.tipo !== undefined) {
        if (!TIPOS.includes(req.body.tipo)) {
          return res.status(400).json({
            mensagem: "O tipo deve ser empresa ou banco."
          });
        }

        // Um banco com contratos concedidos não pode virar empresa.
        if (atual.tipo === "banco" && req.body.tipo !== "banco") {
          const contratos = await Contrato.listarPorBanco(atual._id.toString());

          if (contratos.length > 0) {
            return res.status(409).json({
              mensagem: "Este banco já concedeu contratos e não pode mudar de tipo."
            });
          }
        }

        dados.tipo = req.body.tipo;
      }

      await Agente.atualizarPorUsuario(req.usuario.id, dados);

      return res.status(200).json({
        mensagem: "Agente atualizado com sucesso!"
      });
    } catch (erro) {
      return responderErro(res, erro, "Erro ao atualizar agente.");
    }
  }

  // DELETE /api/agentes/me
  static async excluir(req, res) {
    try {
      const agente = await Agente.buscarPorUsuario(req.usuario.id);

      if (!agente) {
        return res.status(404).json({
          mensagem: "Agente não encontrado."
        });
      }

      const agenteId = agente._id.toString();

      const contratos = await Contrato.listarPorBanco(agenteId);

      if (contratos.some(c => c.situacao === "Ativo")) {
        return res.status(409).json({
          mensagem: "Existem contratos ativos concedidos por este agente."
        });
      }

      const automoveis = await Automovel.listarPorProprietario("agente", agenteId);

      for (const automovel of automoveis) {
        if (await Pedido.existeAtivoParaAutomovel(automovel._id.toString())) {
          return res.status(409).json({
            mensagem: "Um dos automóveis deste agente possui pedidos em andamento."
          });
        }
      }

      for (const automovel of automoveis) {
        await Automovel.excluir(automovel._id.toString());
      }

      await Agente.excluirPorUsuario(req.usuario.id);

      return res.status(200).json({
        mensagem: "Agente excluído com sucesso!"
      });
    } catch (erro) {
      return responderErro(res, erro, "Erro ao excluir agente.");
    }
  }
}

module.exports = AgenteController;
