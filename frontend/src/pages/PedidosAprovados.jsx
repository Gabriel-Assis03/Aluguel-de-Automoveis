import { useState } from "react";

import { useDados } from "../hooks/useDados";
import {
    listarPedidosAprovados,
    executarPedido
} from "../services/pedidosService";
import { formatarData, formatarDataHora } from "../utils/formatar";

// Pedidos aprovados aguardando a confirmação de execução do contrato.
function PedidosAprovados({ agente, versao, aoAlterar }) {
    const { dados: pedidos, erro: erroCarga, recarregar } =
        useDados(listarPedidosAprovados, [], versao);

    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    async function confirmarExecucao(id) {
        try {
            setErro("");
            setMensagem("");

            const resultado = await executarPedido(id);

            setMensagem(resultado.mensagem);
            recarregar();
            aoAlterar();
        } catch (e) {
            setErro(e.message);
        }
    }

    return (
        <section>
            <h2>Pedidos aprovados</h2>

            {(erro || erroCarga) && <p>{erro || erroCarga}</p>}
            {mensagem && <p>{mensagem}</p>}

            {pedidos.length === 0 ? (
                <p>Nenhum pedido aprovado aguardando execução.</p>
            ) : (
                pedidos.map((pedido) => (
                    <article key={pedido._id}>
                        <h3>{pedido.cliente?.nome || "Cliente"}</h3>

                        <p>
                            Automóvel:{" "}
                            {pedido.automovel
                                ? `${pedido.automovel.marca} ${pedido.automovel.modelo}`
                                : "Não encontrado"}
                        </p>
                        <p>Período: {formatarData(pedido.dataInicio)} a {formatarData(pedido.dataFim)}</p>
                        <p>
                            Aprovado por {pedido.avaliacao?.agenteNome || "-"} em{" "}
                            {formatarDataHora(pedido.avaliacao?.data)}
                        </p>

                        {pedido.agenteId === agente._id ? (
                            <button onClick={() => confirmarExecucao(pedido._id)}>
                                Confirmar execução
                            </button>
                        ) : (
                            <p>Somente o agente que aprovou pode confirmar a execução.</p>
                        )}

                        <hr />
                    </article>
                ))
            )}
        </section>
    );
}

export default PedidosAprovados;
