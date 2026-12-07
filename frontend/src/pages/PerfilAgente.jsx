import { useState } from "react";

import {
    cadastrarAgente,
    atualizarAgente,
    excluirAgente
} from "../services/agentesService";

import { formatarCnpj } from "../utils/formatar";

function FormularioAgente({ inicial, aoSalvar, aoCancelar }) {
    const [formulario, setFormulario] = useState(() => ({
        nome: inicial?.nome || "",
        cnpj: inicial?.cnpj || "",
        endereco: inicial?.endereco || "",
        tipo: inicial?.tipo || "empresa"
    }));

    const [erro, setErro] = useState("");

    function alterarCampo(e) {
        const { name, value } = e.target;
        setFormulario({ ...formulario, [name]: value });
    }

    async function enviar(e) {
        e.preventDefault();
        setErro("");

        try {
            await aoSalvar(formulario);
        } catch (error) {
            setErro(error.message);
        }
    }

    return (
        <form onSubmit={enviar}>
            {erro && <p>{erro}</p>}

            <input name="nome" placeholder="Nome da empresa ou banco"
                value={formulario.nome} onChange={alterarCampo} required />

            <input name="cnpj" placeholder="CNPJ (14 dígitos)"
                value={formulario.cnpj} onChange={alterarCampo} required />

            <input name="endereco" placeholder="Endereço"
                value={formulario.endereco} onChange={alterarCampo} required />

            <label>Tipo de agente</label>

            <select name="tipo" value={formulario.tipo} onChange={alterarCampo}>
                <option value="empresa">Empresa</option>
                <option value="banco">Banco</option>
            </select>

            <button type="submit">
                {inicial ? "Salvar alterações" : "Cadastrar agente"}
            </button>

            {aoCancelar && (
                <button type="button" onClick={aoCancelar}>
                    Cancelar
                </button>
            )}
        </form>
    );
}

function PerfilAgente({ agente, aoAlterar }) {
    const [editando, setEditando] = useState(false);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    async function salvarNovo(dados) {
        await cadastrarAgente(dados);
        setMensagem("Agente cadastrado com sucesso!");
        aoAlterar();
    }

    async function salvarEdicao(dados) {
        await atualizarAgente(dados);
        setEditando(false);
        setMensagem("Dados atualizados com sucesso!");
        aoAlterar();
    }

    async function excluir() {
        if (!window.confirm("Deseja realmente excluir o cadastro do agente?")) {
            return;
        }

        try {
            setErro("");
            await excluirAgente();
            setMensagem("Cadastro excluído.");
            aoAlterar();
        } catch (error) {
            setErro(error.message);
        }
    }

    if (!agente) {
        return (
            <section>
                <h2>Complete o cadastro do agente</h2>
                <p>Informe os dados da empresa ou banco que você representa.</p>
                {mensagem && <p>{mensagem}</p>}
                <FormularioAgente aoSalvar={salvarNovo} />
            </section>
        );
    }

    if (editando) {
        return (
            <section>
                <h2>Editar dados do agente</h2>
                <FormularioAgente
                    inicial={agente}
                    aoSalvar={salvarEdicao}
                    aoCancelar={() => setEditando(false)}
                />
            </section>
        );
    }

    return (
        <section>
            <h2>Meu cadastro de agente</h2>

            {erro && <p>{erro}</p>}
            {mensagem && <p>{mensagem}</p>}

            <p>Nome: {agente.nome}</p>
            <p>CNPJ: {formatarCnpj(agente.cnpj)}</p>
            <p>Endereço: {agente.endereco}</p>
            <p>Tipo: {agente.tipo === "banco" ? "Banco" : "Empresa"}</p>

            <button onClick={() => { setMensagem(""); setEditando(true); }}>
                Editar dados
            </button>

            <button onClick={excluir}>
                Excluir cadastro
            </button>
        </section>
    );
}

export default PerfilAgente;
