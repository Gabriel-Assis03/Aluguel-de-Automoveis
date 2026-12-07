
import { useEffect, useState } from "react";

import {
  listarPedidosPendentes,
  avaliarPedido
} from "../services/pedidosService";

import { listarAutomoveis } from "../services/automoveisService";

function Avaliacoes({ usuario }) {
  const [pedidos, setPedidos] = useState([]);
  const [automoveis, setAutomoveis] = useState([]);
  const [observacoes, setObservacoes] = useState({});
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  async function carregarDados() {
    try {
      setErro("");

      const [dadosPedidos, dadosAutomoveis] = await Promise.all([
        listarPedidosPendentes(),
        listarAutomoveis()
      ]);

      setPedidos(dadosPedidos);
      setAutomoveis(dadosAutomoveis);
    } catch (erro) {
      setErro(erro.message);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  async function realizarAvaliacao(pedidoId, status) {
    const observacao = observacoes[pedidoId]?.trim();

    if (!observacao) {
      setErro("Informe uma justificativa para a avaliação.");
      return;
    }

    try {
      setErro("");
      setMensagem("");

      const resultado = await avaliarPedido(pedidoId, {
        status,
        observacao,
        agenteId: usuario._id
      });

      setMensagem(resultado.mensagem);

      setObservacoes((anterior) => ({
        ...anterior,
        [pedidoId]: ""
      }));

      await carregarDados();
    } catch (erro) {
      setErro(erro.message);
    }
  }

  return (
    <section>
      <h2>Avaliação financeira dos pedidos</h2>

      {erro && <p>{erro}</p>}
      {mensagem && <p>{mensagem}</p>}

      {pedidos.length === 0 ? (
        <p>Não existem pedidos pendentes de avaliação.</p>
      ) : (
        pedidos.map((pedido) => {
          const automovel = automoveis.find(
            (item) => item._id === pedido.automovelId
          );

          return (
            <article key={pedido._id}>
              <h3>Pedido #{pedido._id}</h3>

              <p>
                Cliente: {pedido.clienteId}
              </p>

              <p>
                Automóvel: {automovel
                  ? `${automovel.marca} ${automovel.modelo}`
                  : "Não encontrado"}
              </p>

              <p>Início: {pedido.dataInicio}</p>
              <p>Término: {pedido.dataFim}</p>
              <p>Status: {pedido.status}</p>

              <label>Justificativa da avaliação</label>

              <textarea
                value={observacoes[pedido._id] || ""}
                onChange={(event) =>
                  setObservacoes((anterior) => ({
                    ...anterior,
                    [pedido._id]: event.target.value
                  }))
                }
                placeholder="Descreva o motivo da aprovação ou reprovação..."
              />

              <div>
                <button
                  onClick={() =>
                    realizarAvaliacao(pedido._id, "Aprovado")
                  }
                >
                  Aprovar
                </button>

                <button
                  onClick={() =>
                    realizarAvaliacao(pedido._id, "Reprovado")
                  }
                >
                  Reprovar
                </button>
              </div>

              <hr />
            </article>
          );
        })
      )}
    </section>
  );
}

export default Avaliacoes;
