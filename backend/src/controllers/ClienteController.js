
const Cliente = require("../models/Cliente");

class ClienteController {

    static async listar(req, res) {
        try {
            const clientes = await Cliente.listar();
            res.status(200).json(clientes);
        } catch (error) {
            res.status(500).json({ erro: error.message });
        }
    }

    static async buscarPorId(req, res) {
        try {
            const cliente = await Cliente.buscarPorId(req.params.id);

            if (!cliente) {
                return res.status(404).json({
                    mensagem: "Cliente não encontrado."
                });
            }

            res.status(200).json(cliente);
        } catch (error) {
            res.status(500).json({ erro: error.message });
        }
    }

    static async criar(req, res) {
        try {
            const { nome, email, telefone } = req.body;

            if (!nome || !email || !telefone) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos."
                });
            }

            const resultado = await Cliente.criar({
                nome,
                email,
                telefone
            });

            res.status(201).json({
                mensagem: "Cliente cadastrado com sucesso!",
                id: resultado.insertedId
            });

        } catch (error) {
            res.status(500).json({ erro: error.message });
        }
    }

    static async atualizar(req, res) {
        try {
            const { nome, email, telefone } = req.body;

            if (!nome || !email || !telefone) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos."
                });
            }

            const resultado = await Cliente.atualizar(
                req.params.id,
                { nome, email, telefone }
            );

            if (!resultado || resultado.matchedCount === 0) {
                return res.status(404).json({
                    mensagem: "Cliente não encontrado."
                });
            }

            res.status(200).json({
                mensagem: "Cliente atualizado com sucesso!"
            });

        } catch (error) {
            res.status(500).json({ erro: error.message });
        }
    }

    static async excluir(req, res) {
        try {
            const resultado = await Cliente.excluir(req.params.id);

            if (!resultado || resultado.deletedCount === 0) {
                return res.status(404).json({
                    mensagem: "Cliente não encontrado."
                });
            }

            res.status(200).json({
                mensagem: "Cliente excluído com sucesso!"
            });

        } catch (error) {
            res.status(500).json({ erro: error.message });
        }
    }
}

module.exports = ClienteController;
