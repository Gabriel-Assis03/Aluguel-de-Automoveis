import { requisicao } from "./api";

// Todos os automóveis (usado para escolher o carro de um pedido).
export function listarAutomoveis() {
    return requisicao("/automoveis");
}

// Apenas os automóveis do usuário logado.
export function listarMeusAutomoveis() {
    return requisicao("/automoveis/meus");
}

export function cadastrarAutomovel(dados) {
    return requisicao("/automoveis", { metodo: "POST", corpo: dados });
}

export function atualizarAutomovel(id, dados) {
    return requisicao(`/automoveis/${id}`, { metodo: "PUT", corpo: dados });
}

export function excluirAutomovel(id) {
    return requisicao(`/automoveis/${id}`, { metodo: "DELETE" });
}
