
const API_URL = "http://localhost:3001/api/agentes";

export async function listarAgentes() {
  const resposta = await fetch(API_URL);
  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error("Erro ao buscar agentes.");
  }

  return resultado;
}

export async function cadastrarAgente(dados) {
  const resposta = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });

  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error(resultado.mensagem || "Erro ao cadastrar agente.");
  }

  return resultado;
}

export async function atualizarAgente(id, dados) {
  const resposta = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });

  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error(resultado.mensagem || "Erro ao atualizar agente.");
  }

  return resultado;
}

export async function excluirAgente(id) {
  const resposta = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error(resultado.mensagem || "Erro ao excluir agente.");
  }

  return resultado;
}
