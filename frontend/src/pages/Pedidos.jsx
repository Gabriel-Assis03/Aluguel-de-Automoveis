
import { useEffect, useState } from "react";

import { listarAutomoveis } from "../services/automoveisService";
import {
    criarPedido,
    listarPedidosCliente,
    cancelarPedido,
    atualizarPedido
} from "../services/pedidosService";

const CLIENTES_URL = "http://localhost:3001/api/clientes";

function Pedidos({ usuario }) {
    const [cliente, setCliente] = useState(null);
    const [automoveis, setAutomoveis] = useState([]);
    const [pedidos, setPedidos] = useState([]);

    const [automovelId, setAutomovelId] = useState("");
    const [editandoId, setEditandoId] = useState(null);
    const [dataInicio, setDataInicio] = useState("");
    const [dataFim, setDataFim] = useState("");

    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    async function carregarDados() {
        try {
            setErro("");

            // Busca o cadastro do cliente pelo usuário logado
            const respostaCliente = await fetch(
                `${CLIENTES_URL}/usuario/${usuario._id}`
            );

            const dadosCliente = await respostaCliente.json();

            if (!respostaCliente.ok) {
                throw new Error(
                    dadosCliente.mensagem || "Não foi possível buscar seu cadastro."
                );
            }

            setCliente(dadosCliente);

            // Busca os automóveis cadastrados
            const dadosAutomoveis = await listarAutomoveis();
            setAutomoveis(dadosAutomoveis);

            // Busca os pedidos do cliente
            const dadosPedidos = await listarPedidosCliente(
                dadosCliente._id
            );

            setPedidos(dadosPedidos);
        } catch (erro) {
            setErro(erro.message);
        }
    }

    useEffect(() => {
        carregarDados();
    }, [usuario._id]);


    async function enviarPedido(event) {
        event.preventDefault();
        setErro("");
        setMensagem("");

        try {
            const dados = {
                usuarioId: usuario._id,
                automovelId,
                dataInicio,
                dataFim
            };

            if (editandoId) {
                await atualizarPedido(editandoId, dados);
                setMensagem("Pedido atualizado com sucesso!");
            } else {
                await criarPedido(dados);
                setMensagem("Pedido enviado com sucesso!");
            }

            setAutomovelId("");
            setDataInicio("");
            setDataFim("");
            setEditandoId(null);

            await carregarDados();
        } catch (erro) {
            setErro(erro.message);
        }
    }

    function editar(pedido) {
        setEditandoId(pedido._id);
        setAutomovelId(pedido.automovelId);
        setDataInicio(pedido.dataInicio);
        setDataFim(pedido.dataFim);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    function cancelarEdicao() {
        setEditandoId(null);
        setAutomovelId("");
        setDataInicio("");
        setDataFim("");
    }


    async function cancelar(id) {
        if (!window.confirm("Deseja cancelar este pedido?")) {
            return;
        }

        try {
            setErro("");
            setMensagem("");

            await cancelarPedido(id);

            setMensagem("Pedido cancelado com sucesso!");
            await carregarDados();
        } catch (erro) {
            setErro(erro.message);
        }
    }

    if (!cliente) {
        return (
            <section>
                <h2>Pedidos de aluguel</h2>
                {erro ? (
                    <p>{erro}</p>
                ) : (
                    <p>Carregando cadastro do cliente...</p>
                )}
            </section>
        );
    }

    return (
        <section>
            <h2>Solicitar aluguel</h2>

            {erro && <p>{erro}</p>}
            {mensagem && <p>{mensagem}</p>}

            <form onSubmit={enviarPedido}>
                <label>Automóvel</label>

                <select
                    value={automovelId}
                    onChange={(event) => setAutomovelId(event.target.value)}
                    required
                >
                    <option value="">Selecione um automóvel</option>

                    {automoveis.map((automovel) => (
                        <option key={automovel._id} value={automovel._id}>
                            {automovel.marca} {automovel.modelo} - {automovel.ano}
                        </option>
                    ))}
                </select>

                <label>Data de início</label>

                <input
                    type="date"
                    value={dataInicio}
                    onChange={(event) => setDataInicio(event.target.value)}
                    required
                />

                <label>Data de término</label>

                <input
                    type="date"
                    value={dataFim}
                    onChange={(event) => setDataFim(event.target.value)}
                    min={dataInicio || undefined}
                    required
                />

                <button type="submit" disabled={automoveis.length === 0}>
                    {editandoId ? "Salvar alterações" : "Enviar pedido"}
                </button>

                {editandoId && (
                    <button type="button" onClick={cancelarEdicao}>
                        Cancelar edição
                    </button>
                )}
            </form>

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

                            <p>Início: {pedido.dataInicio}</p>
                            <p>Término: {pedido.dataFim}</p>
                            <p>Status: {pedido.status}</p>

                            {pedido.status === "Em análise" && (
                                <>
                                    <button onClick={() => editar(pedido)}>
                                        Editar pedido
                                    </button>

                                    <button onClick={() => cancelar(pedido._id)}>
                                        Cancelar pedido
                                    </button>
                                </>
                            )}

                            {pedido.parecer && (
                                <p>
                                    **Justificativa do agente:** {pedido.parecer}
                                </p>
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
