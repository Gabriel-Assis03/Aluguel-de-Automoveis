
const API_URL = "http://localhost:3001/api/pedidos";

export async function criarPedido(dados) {
    const resposta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao criar pedido.");
    }

    return resultado;
}

export async function listarPedidosCliente(clienteId) {
    const resposta = await fetch(`${API_URL}/cliente/${clienteId}`);
    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error("Erro ao buscar pedidos.");
    }

    return resultado;
}

export async function cancelarPedido(id) {
    const resposta = await fetch(`${API_URL}/${id}/cancelar`, {
        method: "PUT"
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao cancelar pedido.");
    }

    return resultado;
}


export async function listarPedidosPendentes() {
    const resposta = await fetch(`${API_URL}/pendentes`);
    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error("Erro ao buscar pedidos pendentes.");
    }

    return resultado;
}

export async function avaliarPedido(id, dados) {
    const resposta = await fetch(`${API_URL}/${id}/avaliar`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao avaliar pedido.");
    }

    return resultado;
}


export async function atualizarPedido(id, dados) {
    const resposta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao atualizar pedido.");
    }

    return resultado;
}

export async function listarPedidosAprovados() {
    const resposta = await fetch(`${API_URL}/aprovados`);
    return await resposta.json();
}
