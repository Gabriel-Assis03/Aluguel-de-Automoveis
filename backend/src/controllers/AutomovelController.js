const Automovel = require("../models/Automovel");
const Cliente = require("../models/Cliente");
const Agente = require("../models/Agente");
const Pedido = require("../models/Pedido");
const { responderErro } = require("../utils/erros");

// Descobre quem é o "dono" do automóvel a partir do usuário logado:
// cliente -> proprietário cliente; agente -> proprietário empresa ou banco.
async function obterProprietario(usuario) {
    if (usuario.perfil === "cliente") {
        const cliente = await Cliente.buscarPorUsuario(usuario.id);
        if (!cliente) return null;

        return { tipo: "cliente", id: cliente._id.toString(), nome: cliente.nome };
    }

    const agente = await Agente.buscarPorUsuario(usuario.id);
    if (!agente) return null;

    return { tipo: agente.tipo, id: agente._id.toString(), nome: agente.nome };
}

function validarCampos(corpo) {
    const marca = String(corpo.marca ?? "").trim();
    const modelo = String(corpo.modelo ?? "").trim();
    const matricula = String(corpo.matricula ?? "").trim();
    const placa = String(corpo.placa ?? "").replace(/[\s-]/g, "").toUpperCase();
    const ano = Number(corpo.ano);

    if (!marca || !modelo || !matricula || !placa || !corpo.ano) {
        return { erro: "Preencha todos os campos." };
    }

    const anoMaximo = new Date().getFullYear() + 1;

    if (!Number.isInteger(ano) || ano < 1900 || ano > anoMaximo) {
        return { erro: "Ano inválido." };
    }

    return { dados: { marca, modelo, ano, placa, matricula } };
}

class AutomovelController {

  // GET /api/automoveis  (qualquer usuário logado: usado para escolher o carro no pedido)
  static async listar(req, res) {
    try {
      const automoveis = await Automovel.listarTodos();
      return res.status(200).json(automoveis);
    } catch (erro) {
      return responderErro(res, erro, "Erro ao listar automóveis.");
    }
  }

  // GET /api/automoveis/meus
  static async listarMeus(req, res) {
    try {
      const proprietario = await obterProprietario(req.usuario);

      if (!proprietario) return res.status(200).json([]);

      const automoveis = await Automovel.listarPorProprietario(
        req.usuario.perfil,
        proprietario.id
      );

      return res.status(200).json(automoveis);
    } catch (erro) {
      return responderErro(res, erro, "Erro ao listar automóveis.");
    }
  }

  // POST /api/automoveis
  static async criar(req, res) {
    try {
      const proprietario = await obterProprietario(req.usuario);

      if (!proprietario) {
        return res.status(400).json({
          mensagem: "Complete o seu cadastro antes de cadastrar automóveis."
        });
      }

      const { erro, dados } = validarCampos(req.body);

      if (erro) return res.status(400).json({ mensagem: erro });

      if (await Automovel.buscarPorPlaca(dados.placa)) {
        return res.status(409).json({
          mensagem: "Já existe um automóvel cadastrado com esta placa."
        });
      }

      const resultado = await Automovel.criar({ ...dados, proprietario });

      return res.status(201).json({
        mensagem: "Automóvel cadastrado com sucesso!",
        id: resultado.insertedId
      });
    } catch (erro) {
      return responderErro(res, erro, "Erro ao cadastrar automóvel.");
    }
  }

  // PUT /api/automoveis/:id  (somente o proprietário)
  static async atualizar(req, res) {
    try {
      const automovel = await Automovel.buscarPorId(req.params.id);

      if (!automovel) {
        return res.status(404).json({ mensagem: "Automóvel não encontrado." });
      }

      const proprietario = await obterProprietario(req.usuario);

      if (!proprietario || automovel.proprietario?.id !== proprietario.id) {
        return res.status(403).json({
          mensagem: "Você só pode alterar os seus próprios automóveis."
        });
      }

      const { erro, dados } = validarCampos({ ...automovel, ...req.body });

      if (erro) return res.status(400).json({ mensagem: erro });

      if (dados.placa !== automovel.placa &&
          await Automovel.buscarPorPlaca(dados.placa)) {
        return res.status(409).json({
          mensagem: "Já existe um automóvel cadastrado com esta placa."
        });
      }

      await Automovel.atualizar(req.params.id, dados);

      return res.status(200).json({
        mensagem: "Automóvel atualizado com sucesso!"
      });
    } catch (erro) {
      return responderErro(res, erro, "Erro ao atualizar automóvel.");
    }
  }

  // DELETE /api/automoveis/:id  (somente o proprietário)
  static async excluir(req, res) {
    try {
      const automovel = await Automovel.buscarPorId(req.params.id);

      if (!automovel) {
        return res.status(404).json({ mensagem: "Automóvel não encontrado." });
      }

      const proprietario = await obterProprietario(req.usuario);

      if (!proprietario || automovel.proprietario?.id !== proprietario.id) {
        return res.status(403).json({
          mensagem: "Você só pode excluir os seus próprios automóveis."
        });
      }

      if (await Pedido.existeAtivoParaAutomovel(req.params.id)) {
        return res.status(409).json({
          mensagem: "Este automóvel possui pedidos em andamento."
        });
      }

      await Automovel.excluir(req.params.id);

      return res.status(200).json({
        mensagem: "Automóvel excluído com sucesso!"
      });
    } catch (erro) {
      return responderErro(res, erro, "Erro ao excluir automóvel.");
    }
  }
}

module.exports = AutomovelController;
