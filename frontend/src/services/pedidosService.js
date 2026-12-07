import { requisicao } from "./api";

// Cliente
export function criarPedido(dados) {
    return requisicao("/pedidos", { metodo: "POST", corpo: dados });
}

export function listarMeusPedidos() {
    return requisicao("/pedidos/meus");
}

export function atualizarPedido(id, dados) {
    return requisicao(`/pedidos/${id}`, { metodo: "PUT", corpo: dados });
}

export function cancelarPedido(id) {
    return requisicao(`/pedidos/${id}/cancelar`, { metodo: "PUT" });
}

// Agente
export function listarPedidosPendentes() {
    return requisicao("/pedidos/pendentes");
}

export function listarPedidosAprovados() {
    return requisicao("/pedidos/aprovados");
}

export function avaliarPedido(id, dados) {
    return requisicao(`/pedidos/${id}/avaliar`, { metodo: "PUT", corpo: dados });
}

export function executarPedido(id) {
    return requisicao(`/pedidos/${id}/executar`, { metodo: "PUT" });
}
