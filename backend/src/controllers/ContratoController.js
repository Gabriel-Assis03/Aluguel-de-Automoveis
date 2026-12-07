
const Contrato = require("../models/Contrato");
const Agente = require("../models/Agente");
const Pedido = require("../models/Pedido");

class ContratoController {

    static async criar(req, res) {
        try {
            const { pedidoId, bancoId, valorFinanciado, prazo } = req.body;

            if (!pedidoId || !bancoId || !valorFinanciado || !prazo) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos."
                });
            }

            if (!ObjectIdValido(pedidoId) || !ObjectIdValido(bancoId)) {
                return res.status(400).json({
                    mensagem: "Identificador inválido."
                });
            }

            const pedido = await Pedido.buscarPorId(pedidoId);

            if (!pedido || pedido.status !== "Aprovado") {
                return res.status(400).json({
                    mensagem: "O contrato só pode ser criado para pedidos aprovados."
                });
            }

            const banco = await Agente.buscarPorId(bancoId);

            if (!banco || banco.tipo !== "banco") {
                return res.status(400).json({
                    mensagem: "O agente informado não é um banco cadastrado."
                });
            }

            if (Number(valorFinanciado) <= 0 || Number(prazo) <= 0) {
                return res.status(400).json({
                    mensagem: "Valor e prazo devem ser maiores que zero."
                });
            }

            const resultado = await Contrato.criar({
                pedidoId,
                bancoId,
                valorFinanciado,
                prazo
            });

            await Pedido.atualizarStatus(
                pedidoId,
                "Contrato em execução"
            );

            return res.status(201).json({
                mensagem: "Contrato criado com sucesso!",
                contratoId: resultado.insertedId
            });

        } catch (erro) {
            return res.status(500).json({
                mensagem: "Erro ao criar contrato.",
                erro: erro.message
            });
        }
    }

    static async listarTodos(req, res) {
        try {
            const contratos = await Contrato.listarTodos();
            return res.json(contratos);
        } catch (erro) {
            return res.status(500).json({ mensagem: erro.message });
        }
    }

    static async listarPorPedido(req, res) {
        try {
            const contratos = await Contrato.listarPorPedido(req.params.pedidoId);
            return res.json(contratos);
        } catch (erro) {
            return res.status(500).json({ mensagem: erro.message });
        }
    }

    static async atualizarSituacao(req, res) {
        try {
            const { situacao } = req.body;

            const situacoesPermitidas = ["Ativo", "Encerrado", "Cancelado"];

            if (!situacoesPermitidas.includes(situacao)) {
                return res.status(400).json({
                    mensagem: "Situação inválida."
                });
            }

            const resultado = await Contrato.atualizarSituacao(
                req.params.id,
                situacao
            );

            if (resultado.matchedCount === 0) {
                return res.status(404).json({
                    mensagem: "Contrato não encontrado."
                });
            }

            return res.json({
                mensagem: "Situação atualizada com sucesso!"
            });

        } catch (erro) {
            return res.status(500).json({ mensagem: erro.message });
        }
    }
}

function ObjectIdValido(id) {
    const { ObjectId } = require("mongodb");
    return ObjectId.isValid(id);
}

module.exports = ContratoController;
