const Contrato = require("../models/Contrato");
const Agente = require("../models/Agente");
const Pedido = require("../models/Pedido");
const { responderErro } = require("../utils/erros");

const SITUACOES = ["Ativo", "Encerrado", "Cancelado"];

class ContratoController {

    // POST /api/contratos  (somente agente do tipo banco)
    static async criar(req, res) {
        try {
            const { pedidoId, valorFinanciado, prazo } = req.body;

            if (!pedidoId || !valorFinanciado || !prazo) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos."
                });
            }

            const banco = await Agente.buscarPorUsuario(req.usuario.id);

            if (!banco || banco.tipo !== "banco") {
                return res.status(403).json({
                    mensagem: "Somente agentes do tipo banco podem conceder contratos de crédito."
                });
            }

            if (!(Number(valorFinanciado) > 0) || !(Number(prazo) > 0)) {
                return res.status(400).json({
                    mensagem: "Valor e prazo devem ser maiores que zero."
                });
            }

            const pedido = await Pedido.buscarPorId(pedidoId).catch(() => null);

            if (!pedido || !["Aprovado", "Contrato em execução"].includes(pedido.status)) {
                return res.status(400).json({
                    mensagem: "O contrato só pode ser criado para pedidos aprovados."
                });
            }

            const existentes = await Contrato.listarPorPedido(pedidoId);

            if (existentes.length > 0) {
                return res.status(409).json({
                    mensagem: "Este pedido já possui um contrato de crédito."
                });
            }

            const resultado = await Contrato.criar({
                pedidoId,
                bancoId: banco._id.toString(),
                valorFinanciado,
                prazo
            });

            // O contrato confirma a execução do pedido (se ainda não estiver em execução).
            await Pedido.atualizarStatus(
                pedidoId,
                "Contrato em execução",
                ["Aprovado"]
            );

            return res.status(201).json({
                mensagem: "Contrato criado com sucesso!",
                contratoId: resultado.insertedId
            });

        } catch (erro) {
            return responderErro(res, erro, "Erro ao criar contrato.");
        }
    }

    // GET /api/contratos  (contratos concedidos pelo banco logado)
    static async listarMeus(req, res) {
        try {
            const agente = await Agente.buscarPorUsuario(req.usuario.id);

            if (!agente || agente.tipo !== "banco") {
                return res.json([]);
            }

            const contratos = await Contrato.listarPorBanco(agente._id.toString());

            return res.json(contratos);
        } catch (erro) {
            return responderErro(res, erro, "Erro ao listar contratos.");
        }
    }

    // PUT /api/contratos/:id/situacao  (somente o banco que concedeu)
    static async atualizarSituacao(req, res) {
        try {
            const { situacao } = req.body;

            if (!SITUACOES.includes(situacao)) {
                return res.status(400).json({
                    mensagem: "Situação inválida."
                });
            }

            const agente = await Agente.buscarPorUsuario(req.usuario.id);
            const contrato = await Contrato.buscarPorId(req.params.id);

            if (!contrato) {
                return res.status(404).json({
                    mensagem: "Contrato não encontrado."
                });
            }

            if (!agente || contrato.bancoId !== agente._id.toString()) {
                return res.status(403).json({
                    mensagem: "Somente o banco que concedeu o contrato pode alterá-lo."
                });
            }

            await Contrato.atualizarSituacao(req.params.id, situacao);

            return res.json({
                mensagem: "Situação atualizada com sucesso!"
            });

        } catch (erro) {
            return responderErro(res, erro, "Erro ao atualizar contrato.");
        }
    }
}

module.exports = ContratoController;
