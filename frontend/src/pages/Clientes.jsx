
import { useState } from "react";
import { cadastrarCliente } from "../services/clientesService";

function Clientes() {
    const [formulario, setFormulario] = useState({
        nome: "",
        cpf: "",
        rg: "",
        endereco: {
            rua: "",
            numero: "",
            bairro: "",
            cidade: "",
            estado: "",
            cep: ""
        },
        profissao: "",
        vinculosEmpregaticios: []
    });

    const [empregador, setEmpregador] = useState("");
    const [rendimento, setRendimento] = useState("");

    function atualizarCampo(e) {
        const { name, value } = e.target;

        if (name in formulario.endereco) {
            setFormulario({
                ...formulario,
                endereco: {
                    ...formulario.endereco,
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

    function adicionarVinculo() {
        if (!empregador || !rendimento) {
            alert("Preencha o empregador e o rendimento.");
            return;
        }

        if (formulario.vinculosEmpregaticios.length >= 3) {
            alert("Você pode adicionar no máximo 3 vínculos.");
            return;
        }

        setFormulario({
            ...formulario,
            vinculosEmpregaticios: [
                ...formulario.vinculosEmpregaticios,
                {
                    empregador,
                    rendimento: Number(rendimento)
                }
            ]
        });

        setEmpregador("");
        setRendimento("");
    }

    function removerVinculo(index) {
        setFormulario({
            ...formulario,
            vinculosEmpregaticios:
                formulario.vinculosEmpregaticios.filter(
                    (_, i) => i !== index
                )
        });
    }

    async function enviarFormulario(e) {
        e.preventDefault();

        try {
            const usuario = JSON.parse(localStorage.getItem("usuario"));

            await cadastrarCliente({
                ...formulario,
                usuarioId: usuario._id
            });

            alert("Cliente cadastrado com sucesso!");

            setFormulario({
                nome: "",
                cpf: "",
                rg: "",
                endereco: {
                    rua: "",
                    numero: "",
                    bairro: "",
                    cidade: "",
                    estado: "",
                    cep: ""
                },
                profissao: "",
                vinculosEmpregaticios: []
            });

        } catch (erro) {
            alert(erro.message);
        }
    }

    return (
        <div>
            <h1>Cadastro de Cliente</h1>

            <form onSubmit={enviarFormulario}>
                <h2>Dados pessoais</h2>

                <input
                    name="nome"
                    placeholder="Nome completo"
                    value={formulario.nome}
                    onChange={atualizarCampo}
                    required
                />

                <input
                    name="cpf"
                    placeholder="CPF"
                    value={formulario.cpf}
                    onChange={atualizarCampo}
                    required
                />

                <input
                    name="rg"
                    placeholder="RG"
                    value={formulario.rg}
                    onChange={atualizarCampo}
                    required
                />

                <input
                    name="profissao"
                    placeholder="Profissão"
                    value={formulario.profissao}
                    onChange={atualizarCampo}
                    required
                />

                <h2>Endereço</h2>

                <input
                    name="rua"
                    placeholder="Rua"
                    value={formulario.endereco.rua}
                    onChange={atualizarCampo}
                    required
                />

                <input
                    name="numero"
                    placeholder="Número"
                    value={formulario.endereco.numero}
                    onChange={atualizarCampo}
                    required
                />

                <input
                    name="bairro"
                    placeholder="Bairro"
                    value={formulario.endereco.bairro}
                    onChange={atualizarCampo}
                    required
                />

                <input
                    name="cidade"
                    placeholder="Cidade"
                    value={formulario.endereco.cidade}
                    onChange={atualizarCampo}
                    required
                />

                <input
                    name="estado"
                    placeholder="Estado"
                    value={formulario.endereco.estado}
                    onChange={atualizarCampo}
                    required
                />

                <input
                    name="cep"
                    placeholder="CEP"
                    value={formulario.endereco.cep}
                    onChange={atualizarCampo}
                    required
                />

                <h2>Vínculos empregatícios</h2>

                {formulario.vinculosEmpregaticios.map((vinculo, index) => (
                    <div key={index}>
                        <p>
                            {vinculo.empregador} - R$ {vinculo.rendimento}
                        </p>

                        <button
                            type="button"
                            onClick={() => removerVinculo(index)}
                        >
                            Remover
                        </button>
                    </div>
                ))}

                {formulario.vinculosEmpregaticios.length < 3 && (
                    <div>
                        <input
                            placeholder="Nome do empregador"
                            value={empregador}
                            onChange={(e) => setEmpregador(e.target.value)}
                        />

                        <input
                            type="number"
                            placeholder="Rendimento mensal"
                            value={rendimento}
                            onChange={(e) => setRendimento(e.target.value)}
                        />

                        <button type="button" onClick={adicionarVinculo}>
                            Adicionar vínculo
                        </button>
                    </div>
                )}

                <br />

                <button type="submit">Cadastrar cliente</button>
            </form>
        </div>
    );
}

export default Clientes;
