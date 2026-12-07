import { useState } from "react";

import {
    cadastrarCliente,
    atualizarCliente,
    excluirCliente
} from "../services/clientesService";

import {
    formatarCpf,
    formatarEndereco,
    formatarMoeda
} from "../utils/formatar";

const ENDERECO_VAZIO = {
    rua: "",
    numero: "",
    bairro: "",
    cidade: "",
    estado: "",
    cep: ""
};

// Formulário usado tanto para cadastrar quanto para editar.
function FormularioCliente({ inicial, aoSalvar, aoCancelar }) {
    const [formulario, setFormulario] = useState(() => ({
        nome: inicial?.nome || "",
        cpf: inicial?.cpf || "",
        rg: inicial?.rg || "",
        profissao: inicial?.profissao || "",
        endereco: typeof inicial?.endereco === "string"
            ? { ...ENDERECO_VAZIO, rua: inicial.endereco }
            : { ...ENDERECO_VAZIO, ...(inicial?.endereco || {}) },
        vinculosEmpregaticios: inicial?.vinculosEmpregaticios || []
    }));

    const [empregador, setEmpregador] = useState("");
    const [rendimento, setRendimento] = useState("");
    const [erro, setErro] = useState("");

    function atualizarCampo(e) {
        const { name, value } = e.target;
        setFormulario({ ...formulario, [name]: value });
    }

    function atualizarEndereco(e) {
        const { name, value } = e.target;
        setFormulario({
            ...formulario,
            endereco: { ...formulario.endereco, [name]: value }
        });
    }

    function adicionarVinculo() {
        if (!empregador.trim() || rendimento === "") {
            setErro("Preencha o empregador e o rendimento.");
            return;
        }

        if (formulario.vinculosEmpregaticios.length >= 3) {
            setErro("Você pode adicionar no máximo 3 vínculos.");
            return;
        }

        setFormulario({
            ...formulario,
            vinculosEmpregaticios: [
                ...formulario.vinculosEmpregaticios,
                { empregador: empregador.trim(), rendimento: Number(rendimento) }
            ]
        });

        setEmpregador("");
        setRendimento("");
        setErro("");
    }

    function removerVinculo(index) {
        setFormulario({
            ...formulario,
            vinculosEmpregaticios: formulario.vinculosEmpregaticios.filter(
                (_, i) => i !== index
            )
        });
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

            <h3>Dados pessoais</h3>

            <input name="nome" placeholder="Nome completo"
                value={formulario.nome} onChange={atualizarCampo} required />

            <input name="cpf" placeholder="CPF (11 dígitos)"
                value={formulario.cpf} onChange={atualizarCampo} required />

            <input name="rg" placeholder="RG"
                value={formulario.rg} onChange={atualizarCampo} required />

            <input name="profissao" placeholder="Profissão"
                value={formulario.profissao} onChange={atualizarCampo} required />

            <h3>Endereço</h3>

            <input name="rua" placeholder="Rua"
                value={formulario.endereco.rua} onChange={atualizarEndereco} required />
            <input name="numero" placeholder="Número"
                value={formulario.endereco.numero} onChange={atualizarEndereco} required />
            <input name="bairro" placeholder="Bairro"
                value={formulario.endereco.bairro} onChange={atualizarEndereco} required />
            <input name="cidade" placeholder="Cidade"
                value={formulario.endereco.cidade} onChange={atualizarEndereco} required />
            <input name="estado" placeholder="Estado"
                value={formulario.endereco.estado} onChange={atualizarEndereco} required />
            <input name="cep" placeholder="CEP"
                value={formulario.endereco.cep} onChange={atualizarEndereco} required />

            <h3>Vínculos empregatícios (máx. 3)</h3>

            {formulario.vinculosEmpregaticios.map((vinculo, index) => (
                <div key={index}>
                    <p>{vinculo.empregador} - {formatarMoeda(vinculo.rendimento)}</p>
                    <button type="button" onClick={() => removerVinculo(index)}>
                        Remover
                    </button>
                </div>
            ))}

            {formulario.vinculosEmpregaticios.length < 3 && (
                <div>
                    <input placeholder="Nome do empregador"
                        value={empregador}
                        onChange={(e) => setEmpregador(e.target.value)} />

                    <input type="number" min="0" step="0.01"
                        placeholder="Rendimento mensal"
                        value={rendimento}
                        onChange={(e) => setRendimento(e.target.value)} />

                    <button type="button" onClick={adicionarVinculo}>
                        Adicionar vínculo
                    </button>
                </div>
            )}

            <br />

            <button type="submit">
                {inicial ? "Salvar alterações" : "Cadastrar dados"}
            </button>

            {aoCancelar && (
                <button type="button" onClick={aoCancelar}>
                    Cancelar
                </button>
            )}
        </form>
    );
}

function PerfilCliente({ cliente, aoAlterar }) {
    const [editando, setEditando] = useState(false);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");

    async function salvarNovo(dados) {
        await cadastrarCliente(dados);
        setMensagem("Dados cadastrados com sucesso!");
        aoAlterar();
    }

    async function salvarEdicao(dados) {
        await atualizarCliente(dados);
        setEditando(false);
        setMensagem("Dados atualizados com sucesso!");
        aoAlterar();
    }

    async function excluir() {
        if (!window.confirm("Deseja realmente excluir o seu cadastro de cliente?")) {
            return;
        }

        try {
            setErro("");
            await excluirCliente();
            setMensagem("Cadastro excluído.");
            aoAlterar();
        } catch (error) {
            setErro(error.message);
        }
    }

    // Ainda não cadastrou os dados de cliente
    if (!cliente) {
        return (
            <section>
                <h2>Complete seu cadastro de cliente</h2>
                <p>Para solicitar aluguéis, informe seus dados pessoais e de renda.</p>
                {mensagem && <p>{mensagem}</p>}
                <FormularioCliente aoSalvar={salvarNovo} />
            </section>
        );
    }

    if (editando) {
        return (
            <section>
                <h2>Editar meus dados</h2>
                <FormularioCliente
                    inicial={cliente}
                    aoSalvar={salvarEdicao}
                    aoCancelar={() => setEditando(false)}
                />
            </section>
        );
    }

    return (
        <section>
            <h2>Meus dados</h2>

            {erro && <p>{erro}</p>}
            {mensagem && <p>{mensagem}</p>}

            <p>Nome: {cliente.nome}</p>
            <p>CPF: {formatarCpf(cliente.cpf)}</p>
            <p>RG: {cliente.rg}</p>
            <p>Profissão: {cliente.profissao}</p>
            <p>Endereço: {formatarEndereco(cliente.endereco)}</p>

            <h3>Vínculos empregatícios</h3>

            {cliente.vinculosEmpregaticios?.length ? (
                cliente.vinculosEmpregaticios.map((v, i) => (
                    <p key={i}>{v.empregador} - {formatarMoeda(v.rendimento)}</p>
                ))
            ) : (
                <p>Nenhum vínculo informado.</p>
            )}

            <button onClick={() => { setMensagem(""); setEditando(true); }}>
                Editar dados
            </button>

            <button onClick={excluir}>
                Excluir cadastro
            </button>
        </section>
    );
}

export default PerfilCliente;
