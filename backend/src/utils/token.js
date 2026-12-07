const crypto = require("crypto");

// JWT (HS256) mínimo, usando apenas o módulo crypto do Node.
const EXPIRACAO_PADRAO_SEGUNDOS = 60 * 60 * 24; // 1 dia

function segredo() {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET não definido no .env");
    }
    return process.env.JWT_SECRET;
}

function base64url(entrada) {
    return Buffer.from(entrada).toString("base64url");
}

function assinar(dados) {
    return crypto.createHmac("sha256", segredo()).update(dados).digest("base64url");
}

function gerarToken(payload, expiraEmSegundos = EXPIRACAO_PADRAO_SEGUNDOS) {
    const cabecalho = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const corpo = base64url(JSON.stringify({
        ...payload,
        exp: Math.floor(Date.now() / 1000) + expiraEmSegundos
    }));
    const assinatura = assinar(`${cabecalho}.${corpo}`);

    return `${cabecalho}.${corpo}.${assinatura}`;
}

// Retorna o payload se o token for válido; caso contrário, lança erro.
function verificarToken(token) {
    const partes = typeof token === "string" ? token.split(".") : [];

    if (partes.length !== 3) throw new Error("Token malformado.");

    const [cabecalho, corpo, assinatura] = partes;
    const esperada = assinar(`${cabecalho}.${corpo}`);

    const a = Buffer.from(assinatura);
    const b = Buffer.from(esperada);

    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        throw new Error("Assinatura inválida.");
    }

    const payload = JSON.parse(Buffer.from(corpo, "base64url").toString());

    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
        throw new Error("Token expirado.");
    }

    return payload;
}

module.exports = { gerarToken, verificarToken };
