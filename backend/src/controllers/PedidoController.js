
const Pedido = require("../models/Pedido");
const Cliente = require("../models/Cliente");
const Automovel = require("../models/Automovel");

class PedidoController {
    static async criar(req, res) {
        try {
            const { usuarioId, automovelId, dataInicio, dataFim } = req.body;

            if (!usuarioId || !automovelId || !dataInicio || !dataFim) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos do pedido."
                });
            }

            const cliente = await Cliente.buscarPorUsuario(usuarioId);

            if (!cliente) {
                return res.status(404).json({
                    mensagem: "Cadastre seus dados de cliente antes de fazer um pedido."
                });
            }

            const automovel = await Automovel.buscarPorId(automovelId);

            if (!automovel) {
                return res.status(404).json({
                    mensagem: "Automóvel não encontrado."
                });
            }

            const inicio = new Date(dataInicio);
            const fim = new Date(dataFim);

            if (isNaN(inicio.getTime()) || isNaN(fim.getTime()) || fim <= inicio) {
                return res.status(400).json({
                    mensagem: "Informe um período de aluguel válido."
                });
            }

            const resultado = await Pedido.criar({
                clienteId: cliente._id.toString(),
                usuarioId,
                automovelId,
                dataInicio,
                dataFim,
                dataCriacao: new Date(),
                status: "Em análise"
            });

            return res.status(201).json({
                mensagem: "Pedido criado com sucesso!",
                id: resultado.insertedId
            });

        } catch (erro) {
            return res.status(500).json({
                mensagem: "Erro ao criar pedido."
            });
        }
    }

    static async listarPorCliente(req, res) {
        try {
            const pedidos = await Pedido.listarPorCliente(req.params.clienteId);
            return res.status(200).json(pedidos);
        } catch (erro) {
            return res.status(500).json({
                mensagem: "Erro ao buscar pedidos."
            });
        }
    }

    static async listarPendentes(req, res) {
        try {
            const pedidos = await Pedido.listarPendentes();
            return res.status(200).json(pedidos);
        } catch (erro) {
            return res.status(500).json({
                mensagem: "Erro ao listar pedidos pendentes."
            });
        }
    }

    static async cancelar(req, res) {
        try {
            const pedido = await Pedido.buscarPorId(req.params.id);

            if (!pedido) {
                return res.status(404).json({
                    mensagem: "Pedido não encontrado."
                });
            }

            if (pedido.status !== "Em análise") {
                return res.status(400).json({
                    mensagem: "Somente pedidos em análise podem ser cancelados."
                });
            }

            await Pedido.atualizarStatus(req.params.id, "Cancelado");

            return res.status(200).json({
                mensagem: "Pedido cancelado com sucesso!"
            });
        } catch (erro) {
            return res.status(500).json({
                mensagem: "Erro ao cancelar pedido."
            });
        }
    }

    static async avaliar(req, res) {
        try {
            const { status, observacao, agenteId } = req.body;

            if (!status || !observacao || !agenteId) {
                return res.status(400).json({
                    mensagem: "Informe o resultado, a observação e o agente responsável."
                });
            }

            if (!["Aprovado", "Reprovado"].includes(status)) {
                return res.status(400).json({
                    mensagem: "A avaliação deve ser Aprovado ou Reprovado."
                });
            }

            const pedido = await Pedido.buscarPorId(req.params.id);

            if (!pedido) {
                return res.status(404).json({
                    mensagem: "Pedido não encontrado."
                });
            }

            if (pedido.status !== "Em análise") {
                return res.status(400).json({
                    mensagem: "Este pedido não está mais disponível para avaliação."
                });
            }

            await Pedido.atualizarStatus(
                req.params.id,
                status,
                agenteId,
                observacao
            );

            return res.status(200).json({
                mensagem: `Pedido ${status.toLowerCase()} com sucesso!`
            });

        } catch (erro) {
            return res.status(500).json({
                mensagem: "Erro ao avaliar pedido."
            });
        }
    }

    static async atualizar(req, res) {
        try {
            const { usuarioId, automovelId, dataInicio, dataFim } = req.body;

            if (!usuarioId || !automovelId || !dataInicio || !dataFim) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos."
                });
            }

            const automovel = await Automovel.buscarPorId(automovelId);

            if (!automovel) {
                return res.status(404).json({
                    mensagem: "Automóvel não encontrado."
                });
            }

            const inicio = new Date(dataInicio);
            const fim = new Date(dataFim);

            if (
                isNaN(inicio.getTime()) ||
                isNaN(fim.getTime()) ||
                fim <= inicio
            ) {
                return res.status(400).json({
                    mensagem: "Informe um período válido."
                });
            }

            const resultado = await Pedido.atualizarDadosCliente(
                req.params.id,
                usuarioId,
                { automovelId, dataInicio, dataFim }
            );

            if (resultado.matchedCount === 0) {
                return res.status(404).json({
                    mensagem: "Pedido não encontrado ou não pode mais ser editado."
                });
            }

            return res.status(200).json({
                mensagem: "Pedido atualizado com sucesso!"
            });

        } catch (erro) {
            return res.status(500).json({
                mensagem: "Erro ao atualizar pedido."
            });
        }
    }

    static async listarAprovados(req, res) {
        try {
            const pedidos = await Pedido.listarAprovados();
            return res.json(pedidos);
        } catch (erro) {
            return res.status(500).json({
                mensagem: erro.message
            });
        }
    }

}

module.exports = PedidoController;
