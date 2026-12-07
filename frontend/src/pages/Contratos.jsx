
import { useEffect, useState } from "react";

import {
    listarContratos,
    criarContrato,
    atualizarSituacaoContrato
} from "../services/contratosService";

import { listarAgentes } from "../services/agentesService";
import { listarPedidosAprovados } from "../services/pedidosService";

function Contratos() {

    const [contratos, setContratos] = useState([]);
    const [bancos, setBancos] = useState([]);
    const [pedidos, setPedidos] = useState([]);

    const [formulario, setFormulario] = useState({
        pedidoId: "",
        bancoId: "",
        valorFinanciado: "",
        prazo: ""
    });

    async function carregarDados() {
        try {
            const [listaContratos, listaAgentes, listaPedidos] =
                await Promise.all([
                    listarContratos(),
                    listarAgentes(),
                    listarPedidosAprovados()
                ]);

            setContratos(listaContratos);
            setBancos(listaAgentes.filter(agente => agente.tipo === "banco"));
            setPedidos(listaPedidos);
        } catch (erro) {
            alert("Erro ao carregar dados: " + erro.message);
        }
    }

    useEffect(() => {
        carregarDados();
    }, []);

    function atualizarCampo(e) {
        setFormulario({
            ...formulario,
            [e.target.name]: e.target.value
        });
    }

    async function cadastrar(e) {
        e.preventDefault();

        try {
            await criarContrato(formulario);

            alert("Contrato criado com sucesso!");

            setFormulario({
                pedidoId: "",
                bancoId: "",
                valorFinanciado: "",
                prazo: ""
            });

            carregarDados();

        } catch (erro) {
            alert(erro.message);
        }
    }

    async function alterarSituacao(id, situacao) {
        try {
            await atualizarSituacaoContrato(id, situacao);
            carregarDados();
        } catch (erro) {
            alert(erro.message);
        }
    }

    return (
        <section>
            <h2>Contratos de Crédito</h2>

            <h3>Cadastrar contrato</h3>

            <form onSubmit={cadastrar}>

                <label>Pedido aprovado:</label>
                <select
                    name="pedidoId"
                    value={formulario.pedidoId}
                    onChange={atualizarCampo}
                    required
                >
                    <option value="">Selecione um pedido</option>

                    {pedidos.map(pedido => (
                        <option key={pedido._id} value={pedido._id}>
                            Pedido {pedido._id}
                        </option>
                    ))}
                </select>

                <br /><br />

                <label>Banco:</label>
                <select
                    name="bancoId"
                    value={formulario.bancoId}
                    onChange={atualizarCampo}
                    required
                >
                    <option value="">Selecione um banco</option>

                    {bancos.map(banco => (
                        <option key={banco._id} value={banco._id}>
                            {banco.nome}
                        </option>
                    ))}
                </select>

                <br /><br />

                <label>Valor financiado:</label>
                <input
                    type="number"
                    name="valorFinanciado"
                    value={formulario.valorFinanciado}
                    onChange={atualizarCampo}
                    min="0.01"
                    step="0.01"
                    required
                />

                <br /><br />

                <label>Prazo (meses):</label>
                <input
                    type="number"
                    name="prazo"
                    value={formulario.prazo}
                    onChange={atualizarCampo}
                    min="1"
                    required
                />

                <br /><br />

                <button type="submit">Cadastrar contrato</button>
            </form>

            <hr />

            <h3>Contratos cadastrados</h3>

            {contratos.length === 0 ? (
                <p>Nenhum contrato cadastrado.</p>
            ) : (
                contratos.map(contrato => (
                    <article key={contrato._id}>
                        <p><strong>Pedido:</strong> {contrato.pedidoId}</p>
                        <p><strong>Banco:</strong> {contrato.bancoId}</p>
                        <p>
                            <strong>Valor:</strong>{" "}
                            R$ {Number(contrato.valorFinanciado).toFixed(2)}
                        </p>
                        <p><strong>Prazo:</strong> {contrato.prazo} meses</p>
                        <p><strong>Situação:</strong> {contrato.situacao}</p>

                        {contrato.situacao === "Ativo" && (
                            <>
                                <button
                                    onClick={() => alterarSituacao(
                                        contrato._id,
                                        "Encerrado"
                                    )}
                                >
                                    Encerrar contrato
                                </button>

                                <button
                                    onClick={() => alterarSituacao(
                                        contrato._id,
                                        "Cancelado"
                                    )}
                                >
                                    Cancelar contrato
                                </button>
                            </>
                        )}

                        <hr />
                    </article>
                ))
            )}
        </section>
    );
}

export default Contratos;
