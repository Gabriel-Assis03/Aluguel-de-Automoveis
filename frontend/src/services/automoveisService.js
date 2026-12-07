
const API_URL = "http://localhost:3001/api/automoveis";

export async function listarAutomoveis() {
  const resposta = await fetch(API_URL);

  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error("Erro ao buscar automóveis.");
  }

  return resultado;
}

export async function cadastrarAutomovel(dados) {
  const resposta = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(dados)
  });

  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error(resultado.mensagem || "Erro ao cadastrar automóvel.");
  }

  return resultado;
}

export async function atualizarAutomovel(id, dados) {
  const resposta = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(dados)
  });

  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error(resultado.mensagem || "Erro ao atualizar automóvel.");
  }

  return resultado;
}

export async function excluirAutomovel(id) {
  const resposta = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error(resultado.mensagem || "Erro ao excluir automóvel.");
  }

  return resultado;
}
