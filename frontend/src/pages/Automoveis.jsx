import { useState } from "react";

import { useDados } from "../hooks/useDados";
import {
    listarMeusAutomoveis,
    cadastrarAutomovel,
    atualizarAutomovel,
    excluirAutomovel
} from "../services/automoveisService";

const FORMULARIO_INICIAL = {
    marca: "",
    modelo: "",
    ano: "",
    placa: "",
    matricula: ""
};

// Gerenciamento dos automóveis do próprio usuário (cliente, empresa ou banco).
function Automoveis() {
    const { dados: automoveis, erro: erroCarga, recarregar } =
        useDados(listarMeusAutomoveis, []);

    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [editandoId, setEditandoId] = useState(null);
    const [erro, setErro] = useState("");

    function alterarCampo(event) {
        const { name, value } = event.target;
        setFormulario({ ...formulario, [name]: value });
    }

    async function salvarAutomovel(event) {
        event.preventDefault();
        setErro("");

        try {
            const dados = { ...formulario, ano: Number(formulario.ano) };

            if (editandoId) {
                await atualizarAutomovel(editandoId, dados);
            } else {
                await cadastrarAutomovel(dados);
            }

            setFormulario(FORMULARIO_INICIAL);
            setEditandoId(null);
            recarregar();
        } catch (e) {
            setErro(e.message);
        }
    }

    function editarAutomovel(automovel) {
        setFormulario({
            marca: automovel.marca,
            modelo: automovel.modelo,
            ano: automovel.ano,
            placa: automovel.placa,
            matricula: automovel.matricula
        });
        setEditandoId(automovel._id);
    }

    async function removerAutomovel(id) {
        if (!window.confirm("Deseja realmente excluir este automóvel?")) return;

        try {
            setErro("");
            await excluirAutomovel(id);
            recarregar();
        } catch (e) {
            setErro(e.message);
        }
    }

    function cancelarEdicao() {
        setFormulario(FORMULARIO_INICIAL);
        setEditandoId(null);
    }

    return (
        <section>
            <h2>Meus automóveis</h2>

            {(erro || erroCarga) && <p>{erro || erroCarga}</p>}

            <h3>{editandoId ? "Editar automóvel" : "Cadastrar automóvel"}</h3>

            <form onSubmit={salvarAutomovel}>
                <input name="marca" placeholder="Marca"
                    value={formulario.marca} onChange={alterarCampo} required />

                <input name="modelo" placeholder="Modelo"
                    value={formulario.modelo} onChange={alterarCampo} required />

                <input name="ano" type="number" placeholder="Ano"
                    value={formulario.ano} onChange={alterarCampo} required />

                <input name="placa" placeholder="Placa"
                    value={formulario.placa} onChange={alterarCampo} required />

                <input name="matricula" placeholder="Matrícula / identificador do veículo"
                    value={formulario.matricula} onChange={alterarCampo} required />

                <button type="submit">
                    {editandoId ? "Salvar alterações" : "Cadastrar automóvel"}
                </button>

                {editandoId && (
                    <button type="button" onClick={cancelarEdicao}>
                        Cancelar edição
                    </button>
                )}
            </form>

            <h3>Automóveis cadastrados</h3>

            {automoveis.length === 0 ? (
                <p>Nenhum automóvel cadastrado.</p>
            ) : (
                automoveis.map((automovel) => (
                    <div key={automovel._id}>
                        <h4>{automovel.marca} {automovel.modelo}</h4>
                        <p>Ano: {automovel.ano}</p>
                        <p>Placa: {automovel.placa}</p>
                        <p>Matrícula: {automovel.matricula}</p>

                        <button onClick={() => editarAutomovel(automovel)}>
                            Editar
                        </button>

                        <button onClick={() => removerAutomovel(automovel._id)}>
                            Excluir
                        </button>
                    </div>
                ))
            )}
        </section>
    );
}

export default Automoveis;
