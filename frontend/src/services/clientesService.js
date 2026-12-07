import { requisicao } from "./api";

// Retorna o cadastro do cliente logado ou null se ainda não existir.
export async function buscarMeuCadastro() {
    try {
        return await requisicao("/clientes/me");
    } catch (erro) {
        if (erro.status === 404) return null;
        throw erro;
    }
}

export function cadastrarCliente(dados) {
    return requisicao("/clientes", { metodo: "POST", corpo: dados });
}

export function atualizarCliente(dados) {
    return requisicao("/clientes/me", { metodo: "PUT", corpo: dados });
}

export function excluirCliente() {
    return requisicao("/clientes/me", { metodo: "DELETE" });
}
