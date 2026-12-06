
const API_URL = "http://localhost:3001/api/clientes";

export async function listarClientes() {
    const resposta = await fetch(API_URL);
    if (!resposta.ok) throw new Error("Erro ao listar clientes");
    return resposta.json();
}

export async function cadastrarCliente(dados) {
    const resposta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    if (!resposta.ok) throw new Error("Erro ao cadastrar cliente");
    return resposta.json();
}

export async function atualizarCliente(id, dados) {
    const resposta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    if (!resposta.ok) throw new Error("Erro ao atualizar cliente");
    return resposta.json();
}

export async function excluirCliente(id) {
    const resposta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (!resposta.ok) throw new Error("Erro ao excluir cliente");
    return resposta.json();
}
