import { requisicao } from "./api";

// Retorna o cadastro do agente logado ou null se ainda não existir.
export async function buscarMeuCadastroAgente() {
    try {
        return await requisicao("/agentes/me");
    } catch (erro) {
        if (erro.status === 404) return null;
        throw erro;
    }
}

export function cadastrarAgente(dados) {
    return requisicao("/agentes", { metodo: "POST", corpo: dados });
}

export function atualizarAgente(dados) {
    return requisicao("/agentes/me", { metodo: "PUT", corpo: dados });
}

export function excluirAgente() {
    return requisicao("/agentes/me", { metodo: "DELETE" });
}
