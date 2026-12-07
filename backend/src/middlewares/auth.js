const { verificarToken } = require("../utils/token");
const { ObjectId } = require("mongodb");

// Exige token válido e preenche req.usuario = { id, perfil }.
function autenticar(req, res, next) {
    const cabecalho = req.headers.authorization || "";
    const [tipo, token] = cabecalho.split(" ");

    if (tipo !== "Bearer" || !token) {
        return res.status(401).json({ mensagem: "Faça login para continuar." });
    }

    try {
        const payload = verificarToken(token);
        req.usuario = { id: payload.id, perfil: payload.perfil };
        next();
    } catch {
        return res.status(401).json({ mensagem: "Sessão inválida ou expirada. Faça login novamente." });
    }
}

// Libera a rota apenas para os perfis informados.
function exigirPerfil(...perfis) {
    return (req, res, next) => {
        if (!req.usuario || !perfis.includes(req.usuario.perfil)) {
            return res.status(403).json({ mensagem: "Você não tem permissão para esta operação." });
        }
        next();
    };
}

// Valida parâmetros de rota que são ObjectId (ex.: :id).
function validarId(nomeParametro = "id") {
    return (req, res, next) => {
        if (!ObjectId.isValid(req.params[nomeParametro])) {
            return res.status(400).json({ mensagem: "Identificador inválido." });
        }
        next();
    };
}

module.exports = { autenticar, exigirPerfil, validarId };
