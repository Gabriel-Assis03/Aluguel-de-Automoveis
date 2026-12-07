
const Cliente = require("../models/Cliente");

class ClienteController {

    static async buscarPorUsuario(req, res) {
        try {
            const cliente = await Cliente.buscarPorUsuario(
                req.params.usuarioId
            );

            if (!cliente) {
                return res.status(404).json({
                    mensagem: "Cadastro de cliente não encontrado."
                });
            }

            res.json(cliente);
        } catch (erro) {
            res.status(500).json({
                mensagem: "Erro ao buscar cadastro."
            });
        }
    }

    static async criar(req, res) {
        try {
            const {
                usuarioId,
                nome,
                cpf,
                rg,
                endereco,
                profissao,
                vinculosEmpregaticios
            } = req.body;

            if (!usuarioId || !nome || !cpf || !rg || !endereco || !profissao) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos obrigatórios."
                });
            }

            if (
                vinculosEmpregaticios &&
                vinculosEmpregaticios.length > 3
            ) {
                return res.status(400).json({
                    mensagem: "O máximo permitido são 3 vínculos empregatícios."
                });
            }

            const resultado = await Cliente.criar({
                usuarioId,
                nome,
                cpf,
                rg,
                endereco,
                profissao,
                vinculosEmpregaticios: vinculosEmpregaticios || []
            });

            res.status(201).json({
                mensagem: "Cliente cadastrado com sucesso!",
                id: resultado.insertedId
            });

        } catch (erro) {
            res.status(500).json({
                mensagem: erro.message || "Erro ao cadastrar cliente."
            });
        }
    }

    static async atualizar(req, res) {
        try {
            const resultado = await Cliente.atualizarPorUsuario(
                req.params.usuarioId,
                req.body
            );

            if (resultado.matchedCount === 0) {
                return res.status(404).json({
                    mensagem: "Cadastro não encontrado."
                });
            }

            res.json({ mensagem: "Cadastro atualizado com sucesso!" });
        } catch (erro) {
            res.status(500).json({
                mensagem: erro.message || "Erro ao atualizar cadastro."
            });
        }
    }

    static async excluir(req, res) {
        try {
            const resultado = await Cliente.excluirPorUsuario(
                req.params.usuarioId
            );

            if (resultado.deletedCount === 0) {
                return res.status(404).json({
                    mensagem: "Cadastro não encontrado."
                });
            }

            res.json({ mensagem: "Cadastro excluído com sucesso!" });
        } catch (erro) {
            res.status(500).json({
                mensagem: "Erro ao excluir cadastro."
            });
        }
    }
}

module.exports = ClienteController;
