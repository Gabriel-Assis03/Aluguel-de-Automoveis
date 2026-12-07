import { useState } from "react";

import { useDados } from "../hooks/useDados";
import { listarAutomoveis } from "../services/automoveisService";
import {
    criarPedido,
    listarMeusPedidos,
    cancelarPedido,
    atualizarPedido
} from "../services/pedidosService";
import { formatarData, formatarDataHora } from "../utils/formatar";

const INICIAL = { pedidos: [], automoveis: [] };

function buscarDados() {
    return Promise.all([listarMeusPedidos(), listarAutomoveis()])
        .then(([pedidos, automoveis]) => ({ pedidos, automoveis }));
}

function Pedidos() {
    const { dados, erro: erroCarga, recarregar } = useDados(buscarDados, INICIAL);
    const { pedidos, automoveis } = dados;

    const [automovelId, setAutomovelId] = useState("");
    const [dataInicio, setDataInicio] = useState("");
    const [dataFim, setDataFim] = useState("");
    const [editandoId, setEditandoId] = useState(null);

    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    function limparFormulario() {
        setAutomovelId("");
        setDataInicio("");
        setDataFim("");
        setEditandoId(null);
    }

    async function enviarPedido(event) {
        event.preventDefault();
        setErro("");
        setMensagem("");

        try {
            const corpo = { automovelId, dataInicio, dataFim };

            if (editandoId) {
                await atualizarPedido(editandoId, corpo);
                setMensagem("Pedido atualizado com sucesso!");
            } else {
                await criarPedido(corpo);
                setMensagem("Pedido enviado com sucesso!");
            }

            limparFormulario();
            recarregar();
        } catch (e) {
            setErro(e.message);
        }
    }

    function editar(pedido) {
        setEditandoId(pedido._id);
        setAutomovelId(pedido.automovelId);
        setDataInicio(pedido.dataInicio);
        setDataFim(pedido.dataFim);

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function cancelar(id) {
        if (!window.confirm("Deseja cancelar este pedido?")) return;

        try {
            setErro("");
            setMensagem("");

            await cancelarPedido(id);

            setMensagem("Pedido cancelado com sucesso!");
            recarregar();
        } catch (e) {
            setErro(e.message);
        }
    }

    return (
        <section>
            <h2>{editandoId ? "Editar pedido" : "Solicitar aluguel"}</h2>

            {(erro || erroCarga) && <p>{erro || erroCarga}</p>}
            {mensagem && <p>{mensagem}</p>}

            <form onSubmit={enviarPedido}>
                <label>Automóvel</label>

                <select
                    value={automovelId}
                    onChange={(e) => setAutomovelId(e.target.value)}
                    required
                >
                    <option value="">Selecione um automóvel</option>

                    {automoveis.map((automovel) => (
                        <option key={automovel._id} value={automovel._id}>
                            {automovel.marca} {automovel.modelo} - {automovel.ano} ({automovel.placa})
                        </option>
                    ))}
                </select>

                <label>Data de início</label>

                <input type="date" value={dataInicio}
                    onChange={(e) => setDataInicio(e.target.value)} required />

                <label>Data de término</label>

                <input type="date" value={dataFim}
                    onChange={(e) => setDataFim(e.target.value)}
                    min={dataInicio || undefined} required />

                <button type="submit" disabled={automoveis.length === 0}>
                    {editandoId ? "Salvar alterações" : "Enviar pedido"}
                </button>

                {editandoId && (
                    <button type="button" onClick={limparFormulario}>
                        Cancelar edição
                    </button>
                )}
            </form>

            {automoveis.length === 0 && (
                <p>Ainda não há automóveis cadastrados para alugar.</p>
            )}

            <hr />

            <h2>Meus pedidos</h2>

            {pedidos.length === 0 ? (
                <p>Você ainda não possui pedidos.</p>
            ) : (
                pedidos.map((pedido) => {
                    const automovel = automoveis.find(
                        (item) => item._id === pedido.automovelId
                    );

                    return (
                        <div key={pedido._id}>
                            <h3>
                                {automovel
                                    ? `${automovel.marca} ${automovel.modelo}`
                                    : "Automóvel não encontrado"}
                            </h3>

                            <p>Criado em: {formatarDataHora(pedido.dataCriacao)}</p>
                            <p>Período: {formatarData(pedido.dataInicio)} a {formatarData(pedido.dataFim)}</p>
                            <p>Status: <strong>{pedido.status}</strong></p>

                            {pedido.avaliacao && (
                                <p>
                                    Avaliação financeira ({pedido.avaliacao.parecer}) por{" "}
                                    {pedido.avaliacao.agenteNome} em{" "}
                                    {formatarDataHora(pedido.avaliacao.data)}:{" "}
                                    {pedido.avaliacao.observacao}
                                </p>
                            )}

                            {pedido.status === "Em análise" && (
                                <button onClick={() => editar(pedido)}>
                                    Editar pedido
                                </button>
                            )}

                            {["Em análise", "Aprovado"].includes(pedido.status) && (
                                <button onClick={() => cancelar(pedido._id)}>
                                    Cancelar pedido
                                </button>
                            )}

                            <hr />
                        </div>
                    );
                })
            )}
        </section>
    );
}

export default Pedidos;
