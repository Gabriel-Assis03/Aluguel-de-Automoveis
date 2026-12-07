const Usuario = require("../models/Usuario");
const { gerarHash, conferirSenha, senhaJaTemHash } = require("../utils/senha");
const { gerarToken } = require("../utils/token");
const { responderErro } = require("../utils/erros");

class AuthController {

    // Cadastro
    static async cadastrar(req, res) {
        try {
            const { nome, senha, perfil } = req.body;
            const email = String(req.body.email || "").trim().toLowerCase();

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

            if (String(senha).length < 6) {
                return res.status(400).json({
                    mensagem: "A senha deve ter pelo menos 6 caracteres."
                });
            }

            const usuarioExistente = await Usuario.listarPorEmail(email);

            if (usuarioExistente) {
                return res.status(409).json({
                    mensagem: "Este e-mail já está cadastrado."
                });
            }

            const resultado = await Usuario.criar({
                nome: String(nome).trim(),
                email,
                senha: gerarHash(String(senha)),
                perfil
            });

            return res.status(201).json({
                mensagem: "Cadastro realizado com sucesso!",
                id: resultado.insertedId
            });

        } catch (erro) {
            return responderErro(res, erro, "Erro ao realizar cadastro.");
        }
    }

    // Login
    static async login(req, res) {
        try {
            const { senha } = req.body;
            const email = String(req.body.email || "").trim().toLowerCase();

            if (!email || !senha) {
                return res.status(400).json({
                    mensagem: "Informe e-mail e senha."
                });
            }

            const usuario = await Usuario.listarPorEmail(email);

            if (!usuario || !conferirSenha(String(senha), usuario.senha)) {
                return res.status(401).json({
                    mensagem: "E-mail ou senha incorretos."
                });
            }

            // Usuários antigos (senha em texto puro) passam a ter hash no primeiro login.
            if (!senhaJaTemHash(usuario.senha)) {
                await Usuario.atualizarSenha(usuario._id, gerarHash(String(senha)));
            }

            const { senha: _senha, ...usuarioSemSenha } = usuario;

            const token = gerarToken({
                id: usuario._id.toString(),
                perfil: usuario.perfil
            });

            return res.status(200).json({
                mensagem: "Login realizado com sucesso!",
                token,
                usuario: usuarioSemSenha
            });

        } catch (erro) {
            return responderErro(res, erro, "Erro ao realizar login.");
        }
    }

}

module.exports = AuthController;
