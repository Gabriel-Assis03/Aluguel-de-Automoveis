const Cliente = require("../models/Cliente");
const Pedido = require("../models/Pedido");
const Automovel = require("../models/Automovel");
const { responderErro, somenteDigitos } = require("../utils/erros");

// Valida e normaliza os dados enviados pelo cliente.
// Retorna { erro } ou { dados }.
function validarDados(corpo, { parcial = false } = {}) {
    const dados = {};

    const textos = ["nome", "rg", "profissao"];
    for (const campo of textos) {
        if (corpo[campo] !== undefined) {
            const valor = String(corpo[campo]).trim();
            if (!valor) return { erro: `O campo ${campo} é obrigatório.` };
            dados[campo] = valor;
        } else if (!parcial) {
            return { erro: "Preencha todos os campos obrigatórios." };
        }
    }

    if (corpo.cpf !== undefined) {
        const cpf = somenteDigitos(corpo.cpf);
        if (cpf.length !== 11) return { erro: "CPF deve ter 11 dígitos." };
        dados.cpf = cpf;
    } else if (!parcial) {
        return { erro: "Preencha todos os campos obrigatórios." };
    }

    if (corpo.endereco !== undefined) {
        const vazio = !corpo.endereco ||
            (typeof corpo.endereco === "object" &&
                !Object.values(corpo.endereco).some(v => String(v).trim()));
        if (vazio) return { erro: "Informe o endereço." };
        dados.endereco = corpo.endereco;
    } else if (!parcial) {
        return { erro: "Preencha todos os campos obrigatórios." };
    }

    if (corpo.vinculosEmpregaticios !== undefined) {
        const vinculos = corpo.vinculosEmpregaticios;

        if (!Array.isArray(vinculos)) {
            return { erro: "Vínculos empregatícios inválidos." };
        }

        if (vinculos.length > 3) {
            return { erro: "O máximo permitido são 3 vínculos empregatícios." };
        }

        dados.vinculosEmpregaticios = [];
        for (const v of vinculos) {
            const empregador = String(v?.empregador ?? "").trim();
            const rendimento = Number(v?.rendimento);

            if (!empregador || !Number.isFinite(rendimento) || rendimento < 0) {
                return { erro: "Cada vínculo precisa de empregador e rendimento válido." };
            }

            dados.vinculosEmpregaticios.push({ empregador, rendimento });
        }
    } else if (!parcial) {
        dados.vinculosEmpregaticios = [];
    }

    return { dados };
}

class ClienteController {

    // GET /api/clientes/me
    static async buscarMeu(req, res) {
        try {
            const cliente = await Cliente.buscarPorUsuario(req.usuario.id);

            if (!cliente) {
                return res.status(404).json({
                    mensagem: "Cadastro de cliente não encontrado."
                });
            }

            return res.json(cliente);
        } catch (erro) {
            return responderErro(res, erro, "Erro ao buscar cadastro.");
        }
    }

    // POST /api/clientes
    static async criar(req, res) {
        try {
            const existente = await Cliente.buscarPorUsuario(req.usuario.id);

            if (existente) {
                return res.status(409).json({
                    mensagem: "Você já possui um cadastro de cliente."
                });
            }

            const { erro, dados } = validarDados(req.body);

            if (erro) return res.status(400).json({ mensagem: erro });

            if (await Cliente.buscarPorCpf(dados.cpf)) {
                return res.status(409).json({
                    mensagem: "Já existe um cliente cadastrado com este CPF."
                });
            }

            const resultado = await Cliente.criar({
                ...dados,
                usuarioId: req.usuario.id
            });

            return res.status(201).json({
                mensagem: "Cliente cadastrado com sucesso!",
                id: resultado.insertedId
            });

        } catch (erro) {
            return responderErro(res, erro, "Erro ao cadastrar cliente.");
        }
    }

    // PUT /api/clientes/me
    static async atualizar(req, res) {
        try {
            const atual = await Cliente.buscarPorUsuario(req.usuario.id);

            if (!atual) {
                return res.status(404).json({
                    mensagem: "Cadastro não encontrado."
                });
            }

            const { erro, dados } = validarDados(req.body, { parcial: true });

            if (erro) return res.status(400).json({ mensagem: erro });

            if (dados.cpf && dados.cpf !== atual.cpf) {
                if (await Cliente.buscarPorCpf(dados.cpf)) {
                    return res.status(409).json({
                        mensagem: "Já existe um cliente cadastrado com este CPF."
                    });
                }
            }

            await Cliente.atualizarPorUsuario(req.usuario.id, dados);

            return res.json({ mensagem: "Cadastro atualizado com sucesso!" });
        } catch (erro) {
            return responderErro(res, erro, "Erro ao atualizar cadastro.");
        }
    }

    // DELETE /api/clientes/me
    static async excluir(req, res) {
        try {
            const cliente = await Cliente.buscarPorUsuario(req.usuario.id);

            if (!cliente) {
                return res.status(404).json({
                    mensagem: "Cadastro não encontrado."
                });
            }

            const clienteId = cliente._id.toString();

            if (await Pedido.existeAtivoParaCliente(clienteId)) {
                return res.status(409).json({
                    mensagem: "Você possui pedidos em andamento. Cancele-os antes de excluir o cadastro."
                });
            }

            const automoveis = await Automovel.listarPorProprietario("cliente", clienteId);

            for (const automovel of automoveis) {
                if (await Pedido.existeAtivoParaAutomovel(automovel._id.toString())) {
                    return res.status(409).json({
                        mensagem: "Um dos seus automóveis possui pedidos em andamento."
                    });
                }
            }

            for (const automovel of automoveis) {
                await Automovel.excluir(automovel._id.toString());
            }

            await Cliente.excluirPorUsuario(req.usuario.id);

            return res.json({ mensagem: "Cadastro excluído com sucesso!" });
        } catch (erro) {
            return responderErro(res, erro, "Erro ao excluir cadastro.");
        }
    }
}

module.exports = ClienteController;
