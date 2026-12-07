// Resposta padrão para erros inesperados nos controllers.
// Violação de índice único do MongoDB (código 11000) vira 409.
function responderErro(res, erro, mensagemPadrao) {
    if (erro && erro.code === 11000) {
        return res.status(409).json({
            mensagem: "Já existe um registro com estes dados (valor duplicado)."
        });
    }

    console.error(mensagemPadrao, erro);

    return res.status(500).json({ mensagem: mensagemPadrao });
}

// Mantém apenas dígitos (CPF, CNPJ, CEP...).
function somenteDigitos(valor) {
    return String(valor ?? "").replace(/\D/g, "");
}

module.exports = { responderErro, somenteDigitos };
