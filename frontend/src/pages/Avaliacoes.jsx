import { useState } from "react";

import { useDados } from "../hooks/useDados";
import {
    listarPedidosPendentes,
    avaliarPedido
} from "../services/pedidosService";
import {
    formatarCpf,
    formatarData,
    formatarDataHora,
    formatarMoeda
} from "../utils/formatar";

function Avaliacoes({ versao, aoAlterar }) {
    const { dados: pedidos, erro: erroCarga, recarregar } =
        useDados(listarPedidosPendentes, [], versao);

    const [observacoes, setObservacoes] = useState({});
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    async function realizarAvaliacao(pedidoId, parecer) {
        const observacao = observacoes[pedidoId]?.trim();

        if (!observacao) {
            setErro("Informe uma justificativa para a avaliação.");
            return;
        }

        try {
            setErro("");
            setMensagem("");

            const resultado = await avaliarPedido(pedidoId, { parecer, observacao });

            setMensagem(resultado.mensagem);
            setObservacoes((anterior) => ({ ...anterior, [pedidoId]: "" }));

            recarregar();
            aoAlterar();
        } catch (e) {
            setErro(e.message);
        }
    }

    return (
        <section>
            <h2>Avaliação financeira dos pedidos</h2>

            {(erro || erroCarga) && <p>{erro || erroCarga}</p>}
            {mensagem && <p>{mensagem}</p>}

            {pedidos.length === 0 ? (
                <p>Não existem pedidos pendentes de avaliação.</p>
            ) : (
                pedidos.map((pedido) => (
                    <article key={pedido._id}>
                        <h3>Pedido de {pedido.cliente?.nome || "cliente não encontrado"}</h3>

                        {pedido.cliente && (
                            <>
                                <p>CPF: {formatarCpf(pedido.cliente.cpf)} | Profissão: {pedido.cliente.profissao}</p>
                                <p>
                                    Renda total: <strong>{formatarMoeda(pedido.cliente.rendaTotal)}</strong>
                                </p>
                                {pedido.cliente.vinculosEmpregaticios.map((v, i) => (
                                    <p key={i}>• {v.empregador}: {formatarMoeda(v.rendimento)}</p>
                                ))}
                            </>
                        )}

                        <p>
                            Automóvel:{" "}
                            {pedido.automovel
                                ? `${pedido.automovel.marca} ${pedido.automovel.modelo} (${pedido.automovel.placa})`
                                : "Não encontrado"}
                        </p>

                        <p>Período: {formatarData(pedido.dataInicio)} a {formatarData(pedido.dataFim)}</p>
                        <p>Criado em: {formatarDataHora(pedido.dataCriacao)}</p>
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
                            <button onClick={() => realizarAvaliacao(pedido._id, "Aprovado")}>
                                Aprovar
                            </button>

                            <button onClick={() => realizarAvaliacao(pedido._id, "Reprovado")}>
                                Reprovar
                            </button>
                        </div>

                        <hr />
                    </article>
                ))
            )}
        </section>
    );
}

export default Avaliacoes;
