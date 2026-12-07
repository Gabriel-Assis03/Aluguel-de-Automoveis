const Pedido = require("../models/Pedido");
const Cliente = require("../models/Cliente");
const Agente = require("../models/Agente");
const Automovel = require("../models/Automovel");
const { responderErro } = require("../utils/erros");

function validarPeriodo(dataInicio, dataFim) {
    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);

    return !isNaN(inicio.getTime()) && !isNaN(fim.getTime()) && fim > inicio;
}

// Anexa dados do cliente (inclusive rendimentos) e do automóvel,
// necessários para o agente analisar financeiramente o pedido.
async function enriquecerPedidos(pedidos) {
    const resultado = [];

    for (const pedido of pedidos) {
        const [cliente, automovel] = await Promise.all([
            Cliente.buscarPorId(pedido.clienteId).catch(() => null),
            Automovel.buscarPorId(pedido.automovelId).catch(() => null)
        ]);

        const vinculos = cliente?.vinculosEmpregaticios || [];

        resultado.push({
            ...pedido,
            cliente: cliente ? {
                nome: cliente.nome,
                cpf: cliente.cpf,
                profissao: cliente.profissao,
                vinculosEmpregaticios: vinculos,
                rendaTotal: vinculos.reduce((soma, v) => soma + Number(v.rendimento || 0), 0)
            } : null,
            automovel: automovel ? {
                marca: automovel.marca,
                modelo: automovel.modelo,
                ano: automovel.ano,
                placa: automovel.placa
            } : null
        });
    }

    return resultado;
}

// Pedido pertence ao cliente logado? Retorna { cliente, pedido } ou envia a resposta de erro.
async function carregarPedidoDoCliente(req, res) {
    const cliente = await Cliente.buscarPorUsuario(req.usuario.id);

    if (!cliente) {
        res.status(404).json({
            mensagem: "Cadastre seus dados de cliente antes de continuar."
        });
        return null;
    }

    const pedido = await Pedido.buscarPorId(req.params.id);

    // 404 (e não 403) para não revelar a existência de pedidos de terceiros.
    if (!pedido || pedido.clienteId !== cliente._id.toString()) {
        res.status(404).json({ mensagem: "Pedido não encontrado." });
        return null;
    }

    return { cliente, pedido };
}

class PedidoController {

    // POST /api/pedidos  (cliente)
    static async criar(req, res) {
        try {
            const { automovelId, dataInicio, dataFim } = req.body;

            if (!automovelId || !dataInicio || !dataFim) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos do pedido."
                });
            }

            const cliente = await Cliente.buscarPorUsuario(req.usuario.id);

            if (!cliente) {
                return res.status(404).json({
                    mensagem: "Cadastre seus dados de cliente antes de fazer um pedido."
                });
            }

            const automovel = await Automovel.buscarPorId(automovelId).catch(() => null);

            if (!automovel) {
                return res.status(404).json({
                    mensagem: "Automóvel não encontrado."
                });
            }

            if (!validarPeriodo(dataInicio, dataFim)) {
                return res.status(400).json({
                    mensagem: "Informe um período de aluguel válido."
                });
            }

            const resultado = await Pedido.criar({
                clienteId: cliente._id.toString(),
                usuarioId: req.usuario.id,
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
            return responderErro(res, erro, "Erro ao criar pedido.");
        }
    }

    // GET /api/pedidos/meus  (cliente)
    static async listarMeus(req, res) {
        try {
            const cliente = await Cliente.buscarPorUsuario(req.usuario.id);

            if (!cliente) return res.status(200).json([]);

            const pedidos = await Pedido.listarPorCliente(cliente._id.toString());

            return res.status(200).json(pedidos);
        } catch (erro) {
            return responderErro(res, erro, "Erro ao buscar pedidos.");
        }
    }

    // PUT /api/pedidos/:id  (cliente, só pedidos "Em análise")
    static async atualizar(req, res) {
        try {
            const { automovelId, dataInicio, dataFim } = req.body;

            if (!automovelId || !dataInicio || !dataFim) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos."
                });
            }

            const carregado = await carregarPedidoDoCliente(req, res);
            if (!carregado) return;

            const automovel = await Automovel.buscarPorId(automovelId).catch(() => null);

            if (!automovel) {
                return res.status(404).json({
                    mensagem: "Automóvel não encontrado."
                });
            }

            if (!validarPeriodo(dataInicio, dataFim)) {
                return res.status(400).json({
                    mensagem: "Informe um período válido."
                });
            }

            const resultado = await Pedido.atualizarDadosCliente(
                req.params.id,
                carregado.cliente._id.toString(),
                { automovelId, dataInicio, dataFim }
            );

            if (resultado.matchedCount === 0) {
                return res.status(400).json({
                    mensagem: "Somente pedidos em análise podem ser editados."
                });
            }

            return res.status(200).json({
                mensagem: "Pedido atualizado com sucesso!"
            });

        } catch (erro) {
            return responderErro(res, erro, "Erro ao atualizar pedido.");
        }
    }

    // PUT /api/pedidos/:id/cancelar  (cliente)
    static async cancelar(req, res) {
        try {
            const carregado = await carregarPedidoDoCliente(req, res);
            if (!carregado) return;

            // Conforme a máquina de estados: pode cancelar enquanto
            // estiver em análise ou aprovado (antes da execução).
            const resultado = await Pedido.atualizarStatus(
                req.params.id,
                "Cancelado",
                ["Em análise", "Aprovado"]
            );

            if (resultado.matchedCount === 0) {
                return res.status(400).json({
                    mensagem: "Este pedido não pode mais ser cancelado."
                });
            }

            return res.status(200).json({
                mensagem: "Pedido cancelado com sucesso!"
            });
        } catch (erro) {
            return responderErro(res, erro, "Erro ao cancelar pedido.");
        }
    }

    // GET /api/pedidos/pendentes  (agente)
    static async listarPendentes(req, res) {
        try {
            const pedidos = await Pedido.listarPendentes();

            return res.status(200).json(await enriquecerPedidos(pedidos));
        } catch (erro) {
            return responderErro(res, erro, "Erro ao listar pedidos pendentes.");
        }
    }

    // GET /api/pedidos/aprovados  (agente)
    static async listarAprovados(req, res) {
        try {
            const pedidos = await Pedido.listarAprovados();

            return res.status(200).json(await enriquecerPedidos(pedidos));
        } catch (erro) {
            return responderErro(res, erro, "Erro ao listar pedidos aprovados.");
        }
    }

    // PUT /api/pedidos/:id/avaliar  (agente)
    static async avaliar(req, res) {
        try {
            const { parecer, observacao } = req.body;

            if (!parecer || !observacao || !String(observacao).trim()) {
                return res.status(400).json({
                    mensagem: "Informe o parecer e a observação."
                });
            }

            if (!["Aprovado", "Reprovado"].includes(parecer)) {
                return res.status(400).json({
                    mensagem: "O parecer deve ser Aprovado ou Reprovado."
                });
            }

            const agente = await Agente.buscarPorUsuario(req.usuario.id);

            if (!agente) {
                return res.status(403).json({
                    mensagem: "Complete o cadastro do agente antes de avaliar pedidos."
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
                    mensagem: pedido.status === "Cancelado"
                        ? "Pedido cancelado não pode ser avaliado."
                        : "Este pedido não está mais disponível para avaliação."
                });
            }

            const resultado = await Pedido.registrarAvaliacao(
                req.params.id,
                parecer,
                {
                    agenteId: agente._id.toString(),
                    agenteNome: agente.nome,
                    agenteTipo: agente.tipo,
                    data: new Date(),
                    parecer,
                    observacao: String(observacao).trim()
                }
            );

            if (resultado.matchedCount === 0) {
                return res.status(409).json({
                    mensagem: "O pedido foi alterado por outra pessoa. Atualize a lista."
                });
            }

            return res.status(200).json({
                mensagem: `Pedido ${parecer.toLowerCase()} com sucesso!`
            });

        } catch (erro) {
            return responderErro(res, erro, "Erro ao avaliar pedido.");
        }
    }

    // PUT /api/pedidos/:id/executar  (agente responsável pela avaliação)
    static async executar(req, res) {
        try {
            const agente = await Agente.buscarPorUsuario(req.usuario.id);

            if (!agente) {
                return res.status(403).json({
                    mensagem: "Complete o cadastro do agente antes de continuar."
                });
            }

            const pedido = await Pedido.buscarPorId(req.params.id);

            if (!pedido) {
                return res.status(404).json({
                    mensagem: "Pedido não encontrado."
                });
            }

            if (pedido.agenteId !== agente._id.toString()) {
                return res.status(403).json({
                    mensagem: "Somente o agente que aprovou o pedido pode confirmar a execução."
                });
            }

            const resultado = await Pedido.atualizarStatus(
                req.params.id,
                "Contrato em execução",
                ["Aprovado"]
            );

            if (resultado.matchedCount === 0) {
                return res.status(400).json({
                    mensagem: "Somente pedidos aprovados podem entrar em execução."
                });
            }

            return res.status(200).json({
                mensagem: "Pedido colocado em execução!"
            });
        } catch (erro) {
            return responderErro(res, erro, "Erro ao confirmar execução.");
        }
    }

}

module.exports = PedidoController;
