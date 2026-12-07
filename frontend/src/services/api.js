const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export function salvarSessao({ token, usuario }) {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuario));
}

export function limparSessao() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
}

export function lerUsuarioSalvo() {
    try {
        const salvo = localStorage.getItem("usuario");
        return salvo && localStorage.getItem("token") ? JSON.parse(salvo) : null;
    } catch {
        return null;
    }
}

// Faz a requisição já enviando o token JWT e padronizando os erros.
export async function requisicao(caminho, { metodo = "GET", corpo } = {}) {
    const token = localStorage.getItem("token");
    const headers = {};

    if (token) headers.Authorization = `Bearer ${token}`;
    if (corpo !== undefined) headers["Content-Type"] = "application/json";

    let resposta;

    try {
        resposta = await fetch(`${API_URL}${caminho}`, {
            method: metodo,
            headers,
            body: corpo !== undefined ? JSON.stringify(corpo) : undefined
        });
    } catch {
        throw new Error("Não foi possível conectar ao servidor.");
    }

    let dados;

    try {
        dados = await resposta.json();
    } catch {
        dados = null;
    }

    if (!resposta.ok) {
        // Sessão expirada: avisa o App para voltar ao login.
        if (resposta.status === 401 && token) {
            limparSessao();
            window.dispatchEvent(new Event("sessao-expirada"));
        }

        const erro = new Error(dados?.mensagem || "Erro na requisição.");
        erro.status = resposta.status;
        throw erro;
    }

    return dados;
}
