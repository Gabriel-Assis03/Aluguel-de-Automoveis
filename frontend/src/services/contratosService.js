import { requisicao } from "./api";

export function listarContratos() {
    return requisicao("/contratos");
}

export function criarContrato(dados) {
    return requisicao("/contratos", { metodo: "POST", corpo: dados });
}

export function atualizarSituacaoContrato(id, situacao) {
    return requisicao(`/contratos/${id}/situacao`, {
        metodo: "PUT",
        corpo: { situacao }
    });
}
