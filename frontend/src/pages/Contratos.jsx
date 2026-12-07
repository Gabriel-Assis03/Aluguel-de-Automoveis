import { useState } from "react";

import { useDados } from "../hooks/useDados";
import {
    listarContratos,
    criarContrato,
    atualizarSituacaoContrato
} from "../services/contratosService";
import { listarPedidosAprovados } from "../services/pedidosService";
import { formatarDataHora, formatarMoeda } from "../utils/formatar";

const FORMULARIO_INICIAL = { pedidoId: "", valorFinanciado: "", prazo: "" };

function Contratos({ agente, versao, aoAlterar }) {
    const ehBanco = agente.tipo === "banco";

    const { dados: contratos, erro: erroContratos, recarregar: recarregarContratos } =
        useDados(listarContratos, [], versao);

    const { dados: pedidos, erro: erroPedidos, recarregar: recarregarPedidos } =
        useDados(listarPedidosAprovados, [], versao);

    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    function atualizarCampo(e) {
        setFormulario({ ...formulario, [e.target.name]: e.target.value });
    }

    async function cadastrar(e) {
        e.preventDefault();
        setErro("");
        setMensagem("");

        try {
            await criarContrato(formulario);

            setMensagem("Contrato criado com sucesso!");
            setFormulario(FORMULARIO_INICIAL);

            recarregarContratos();
            recarregarPedidos();
            aoAlterar();
        } catch (error) {
            setErro(error.message);
        }
    }

    async function alterarSituacao(id, situacao) {
        try {
            setErro("");
            await atualizarSituacaoContrato(id, situacao);
            recarregarContratos();
        } catch (error) {
            setErro(error.message);
        }
    }

    if (!ehBanco) {
        return (
            <section>
                <h2>Contratos de crédito</h2>
                <p>Somente agentes do tipo banco podem conceder contratos de crédito.</p>
            </section>
        );
    }

    return (
        <section>
            <h2>Contratos de crédito</h2>

            {(erro || erroContratos || erroPedidos) && (
                <p>{erro || erroContratos || erroPedidos}</p>
            )}
            {mensagem && <p>{mensagem}</p>}

            <h3>Conceder contrato</h3>

            <form onSubmit={cadastrar}>
                <label>Pedido aprovado</label>

                <select name="pedidoId" value={formulario.pedidoId}
                    onChange={atualizarCampo} required>
                    <option value="">Selecione um pedido</option>

                    {pedidos.map((pedido) => (
                        <option key={pedido._id} value={pedido._id}>
                            {pedido.cliente?.nome || "Cliente"} -{" "}
                            {pedido.automovel
                                ? `${pedido.automovel.marca} ${pedido.automovel.modelo}`
                                : "automóvel"}
                        </option>
                    ))}
                </select>

                <label>Valor financiado</label>
                <input type="number" name="valorFinanciado"
                    value={formulario.valorFinanciado} onChange={atualizarCampo}
                    min="0.01" step="0.01" required />

                <label>Prazo (meses)</label>
                <input type="number" name="prazo"
                    value={formulario.prazo} onChange={atualizarCampo}
                    min="1" required />

                <button type="submit">Conceder contrato</button>
            </form>

            <hr />

            <h3>Meus contratos</h3>

            {contratos.length === 0 ? (
                <p>Nenhum contrato concedido.</p>
            ) : (
                contratos.map((contrato) => (
                    <article key={contrato._id}>
                        <p><strong>Pedido:</strong> {contrato.pedidoId}</p>
                        <p><strong>Valor:</strong> {formatarMoeda(contrato.valorFinanciado)}</p>
                        <p><strong>Prazo:</strong> {contrato.prazo} meses</p>
                        <p><strong>Situação:</strong> {contrato.situacao}</p>
                        <p><strong>Criado em:</strong> {formatarDataHora(contrato.dataCriacao)}</p>

                        {contrato.situacao === "Ativo" && (
                            <>
                                <button onClick={() => alterarSituacao(contrato._id, "Encerrado")}>
                                    Encerrar contrato
                                </button>

                                <button onClick={() => alterarSituacao(contrato._id, "Cancelado")}>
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
