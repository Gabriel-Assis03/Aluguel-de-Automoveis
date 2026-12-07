
const API_URL = "http://localhost:3001/api/contratos";

export async function listarContratos() {
    const resposta = await fetch(API_URL);
    return await resposta.json();
}

export async function criarContrato(dados) {
    const resposta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao criar contrato.");
    }

    return resultado;
}

export async function atualizarSituacaoContrato(id, situacao) {
    const resposta = await fetch(`${API_URL}/${id}/situacao`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ situacao })
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao atualizar contrato.");
    }

    return resultado;
}
