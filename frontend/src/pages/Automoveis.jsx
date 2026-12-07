
import { useEffect, useState } from "react";
import {
  listarAutomoveis,
  cadastrarAutomovel,
  atualizarAutomovel,
  excluirAutomovel
} from "../services/automoveisService";

function Automoveis() {
  const [automoveis, setAutomoveis] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [erro, setErro] = useState("");

  const formularioInicial = {
    marca: "",
    modelo: "",
    ano: "",
    placa: "",
    matricula: "",
    proprietario: {
      tipo: "empresa",
      identificador: ""
    }
  };

  const [formulario, setFormulario] = useState(formularioInicial);

  async function carregarAutomoveis() {
    try {
      const dados = await listarAutomoveis();
      setAutomoveis(dados);
    } catch (erro) {
      setErro(erro.message);
    }
  }

  useEffect(() => {
    carregarAutomoveis();
  }, []);

  function alterarCampo(event) {
    const { name, value } = event.target;

    if (name === "tipo" || name === "identificador") {
      setFormulario({
        ...formulario,
        proprietario: {
          ...formulario.proprietario,
          [name]: value
        }
      });
    } else {
      setFormulario({
        ...formulario,
        [name]: value
      });
    }
  }

  async function salvarAutomovel(event) {
    event.preventDefault();
    setErro("");

    try {
      if (editandoId) {
        await atualizarAutomovel(editandoId, {
          ...formulario,
          ano: Number(formulario.ano)
        });
      } else {
        await cadastrarAutomovel({
          ...formulario,
          ano: Number(formulario.ano)
        });
      }

      setFormulario(formularioInicial);
      setEditandoId(null);
      carregarAutomoveis();
    } catch (erro) {
      setErro(erro.message);
    }
  }

  function editarAutomovel(automovel) {
    setFormulario({
      marca: automovel.marca,
      modelo: automovel.modelo,
      ano: automovel.ano,
      placa: automovel.placa,
      matricula: automovel.matricula,
      proprietario: automovel.proprietario
    });

    setEditandoId(automovel._id);
  }

  async function removerAutomovel(id) {
    const confirmar = window.confirm(
      "Deseja realmente excluir este automóvel?"
    );

    if (!confirmar) return;

    try {
      await excluirAutomovel(id);
      carregarAutomoveis();
    } catch (erro) {
      setErro(erro.message);
    }
  }

  function cancelarEdicao() {
    setFormulario(formularioInicial);
    setEditandoId(null);
  }

  return (
    <div>
      <h1>Gerenciamento de Automóveis</h1>

      <h2>{editandoId ? "Editar automóvel" : "Cadastrar automóvel"}</h2>

      {erro && <p>{erro}</p>}

      <form onSubmit={salvarAutomovel}>
        <input
          name="marca"
          placeholder="Marca"
          value={formulario.marca}
          onChange={alterarCampo}
          required
        />

        <input
          name="modelo"
          placeholder="Modelo"
          value={formulario.modelo}
          onChange={alterarCampo}
          required
        />

        <input
          name="ano"
          type="number"
          placeholder="Ano"
          value={formulario.ano}
          onChange={alterarCampo}
          required
        />

        <input
          name="placa"
          placeholder="Placa"
          value={formulario.placa}
          onChange={alterarCampo}
          required
        />

        <input
          name="matricula"
          placeholder="Matrícula"
          value={formulario.matricula}
          onChange={alterarCampo}
          required
        />

        <label>Tipo de proprietário</label>

        <select
          name="tipo"
          value={formulario.proprietario.tipo}
          onChange={alterarCampo}
        >
          <option value="cliente">Cliente</option>
          <option value="empresa">Empresa</option>
          <option value="banco">Banco</option>
        </select>

        <input
          name="identificador"
          placeholder="Identificador do proprietário"
          value={formulario.proprietario.identificador}
          onChange={alterarCampo}
          required
        />

        <button type="submit">
          {editandoId ? "Salvar alterações" : "Cadastrar automóvel"}
        </button>

        {editandoId && (
          <button type="button" onClick={cancelarEdicao}>
            Cancelar edição
          </button>
        )}
      </form>

      <h2>Automóveis cadastrados</h2>

      {automoveis.length === 0 ? (
        <p>Nenhum automóvel cadastrado.</p>
      ) : (
        automoveis.map((automovel) => (
          <div key={automovel._id}>
            <h3>{automovel.marca} {automovel.modelo}</h3>

            <p>Ano: {automovel.ano}</p>
            <p>Placa: {automovel.placa}</p>
            <p>Matrícula: {automovel.matricula}</p>
            <p>
              Proprietário: {automovel.proprietario.tipo} -{" "}
              {automovel.proprietario.identificador}
            </p>

            <button onClick={() => editarAutomovel(automovel)}>
              Editar
            </button>

            <button onClick={() => removerAutomovel(automovel._id)}>
              Excluir
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default Automoveis;
