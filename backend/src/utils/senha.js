const crypto = require("crypto");

// Hash de senha com scrypt (nativo do Node, sem dependências extras).
// Formato salvo: scrypt$<salt hex>$<hash hex>
const PREFIXO = "scrypt";

function gerarHash(senha) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(senha, salt, 64).toString("hex");
    return `${PREFIXO}$${salt}$${hash}`;
}

function senhaJaTemHash(armazenada) {
    return typeof armazenada === "string" && armazenada.startsWith(`${PREFIXO}$`);
}

function conferirSenha(senha, armazenada) {
    if (typeof senha !== "string" || typeof armazenada !== "string") return false;

    // Compatibilidade com usuários antigos, que ainda têm senha em texto puro.
    if (!senhaJaTemHash(armazenada)) {
        return senha === armazenada;
    }

    const [, salt, hash] = armazenada.split("$");
    const calculado = crypto.scryptSync(senha, salt, 64);
    const esperado = Buffer.from(hash, "hex");

    return esperado.length === calculado.length &&
        crypto.timingSafeEqual(calculado, esperado);
}

module.exports = { gerarHash, conferirSenha, senhaJaTemHash };
