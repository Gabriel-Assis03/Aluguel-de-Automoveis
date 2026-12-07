
import { useEffect, useState } from "react";

import {
  listarAgentes,
  cadastrarAgente,
  atualizarAgente,
  excluirAgente
} from "../services/agentesService";

function Agentes() {
  const formularioInicial = {
    nome: "",
    cnpj: "",
    endereco: "",
    tipo: "empresa"
  };

  const [agentes, setAgentes] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [editandoId, setEditandoId] = useState(null);
  const [erro, setErro] = useState("");

  async function carregarAgentes() {
    try {
      const dados = await listarAgentes();
      setAgentes(dados);
    } catch (erro) {
      setErro(erro.message);
    }
  }

  useEffect(() => {
    carregarAgentes();
  }, []);

  function alterarCampo(event) {
    const { name, value } = event.target;

    setFormulario({
      ...formulario,
      [name]: value
    });
  }

  async function salvarAgente(event) {
    event.preventDefault();
    setErro("");

    try {
      if (editandoId) {
        await atualizarAgente(editandoId, formulario);
      } else {
        await cadastrarAgente(formulario);
      }

      setFormulario(formularioInicial);
      setEditandoId(null);
      await carregarAgentes();
    } catch (erro) {
      setErro(erro.message);
    }
  }

  function editarAgente(agente) {
    setFormulario({
      nome: agente.nome,
      cnpj: agente.cnpj,
      endereco: agente.endereco,
      tipo: agente.tipo
    });

    setEditandoId(agente._id);
  }

  async function removerAgente(id) {
    if (!window.confirm("Deseja realmente excluir este agente?")) {
      return;
    }

    try {
      await excluirAgente(id);
      await carregarAgentes();
    } catch (erro) {
      setErro(erro.message);
    }
  }

  function cancelarEdicao() {
    setFormulario(formularioInicial);
    setEditandoId(null);
  }

  return (
    <section>
      <h2>Gerenciamento de Agentes</h2>

      {erro && <p>{erro}</p>}

      <h3>{editandoId ? "Editar agente" : "Cadastrar agente"}</h3>

      <form onSubmit={salvarAgente}>
        <input
          name="nome"
          placeholder="Nome da empresa ou banco"
          value={formulario.nome}
          onChange={alterarCampo}
          required
        />

        <input
          name="cnpj"
          placeholder="CNPJ"
          value={formulario.cnpj}
          onChange={alterarCampo}
          required
        />

        <input
          name="endereco"
          placeholder="Endereço"
          value={formulario.endereco}
          onChange={alterarCampo}
          required
        />

        <select
          name="tipo"
          value={formulario.tipo}
          onChange={alterarCampo}
        >
          <option value="empresa">Empresa</option>
          <option value="banco">Banco</option>
        </select>

        <button type="submit">
          {editandoId ? "Salvar alterações" : "Cadastrar agente"}
        </button>

        {editandoId && (
          <button type="button" onClick={cancelarEdicao}>
            Cancelar edição
          </button>
        )}
      </form>

      <h3>Agentes cadastrados</h3>

      {agentes.length === 0 ? (
        <p>Nenhum agente cadastrado.</p>
      ) : (
        agentes.map((agente) => (
          <div key={agente._id}>
            <h4>{agente.nome}</h4>
            <p>CNPJ: {agente.cnpj}</p>
            <p>Endereço: {agente.endereco}</p>
            <p>Tipo: {agente.tipo}</p>

            <button onClick={() => editarAgente(agente)}>
              Editar
            </button>

            <button onClick={() => removerAgente(agente._id)}>
              Excluir
            </button>
          </div>
        ))
      )}
    </section>
  );
}

export default Agentes;
