
const Usuario = require("../models/Usuario");

class AuthController {

    // Cadastro
    static async cadastrar(req, res) {
        try {
            const { nome, email, senha, perfil } = req.body;

            if (!nome || !email || !senha || !perfil) {
                return res.status(400).json({
                    mensagem: "Preencha todos os campos."
                });
            }

            if (!["cliente", "agente"].includes(perfil)) {
                return res.status(400).json({
                    mensagem: "Perfil inválido."
                });
            }

            const usuarioExistente =
                await Usuario.listarPorEmail(email);

            if (usuarioExistente) {
                return res.status(409).json({
                    mensagem: "Este e-mail já está cadastrado."
                });
            }

            const resultado = await Usuario.criar({
                nome,
                email,
                senha,
                perfil
            });

            res.status(201).json({
                mensagem: "Cadastro realizado com sucesso!",
                id: resultado.insertedId
            });

        } catch (error) {
            res.status(500).json({
                erro: error.message
            });
        }
    }

    // Login
    static async login(req, res) {
        try {
            const { email, senha } = req.body;

            if (!email || !senha) {
                return res.status(400).json({
                    mensagem: "Informe e-mail e senha."
                });
            }

            const usuario = await Usuario.listarPorEmail(email);

            if (!usuario || usuario.senha !== senha) {
                return res.status(401).json({
                    mensagem: "E-mail ou senha incorretos."
                });
            }

            const { senha: senhaUsuario, ...usuarioSemSenha } = usuario;

            res.status(200).json({
                mensagem: "Login realizado com sucesso!",
                usuario: usuarioSemSenha
            });

        } catch (error) {
            res.status(500).json({
                erro: error.message
            });
        }
    }

}

module.exports = AuthController;
