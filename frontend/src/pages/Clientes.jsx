
import { useEffect, useState } from "react";

import {
    listarClientes,
    cadastrarCliente,
    atualizarCliente,
    excluirCliente
} from "../services/clientesService";

function Clientes() {
    const [clientes, setClientes] = useState([]);

    const [form, setForm] = useState({
        nome: "",
        email: "",
        telefone: ""
    });

    const [editando, setEditando] = useState(null);

    async function carregarClientes() {
        try {
            const dados = await listarClientes();
            setClientes(dados);
        } catch (error) {
            alert(error.message);
        }
    }

    useEffect(() => {
        carregarClientes();
    }, []);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            if (editando) {
                await atualizarCliente(editando, form);
            } else {
                await cadastrarCliente(form);
            }

            setForm({
                nome: "",
                email: "",
                telefone: ""
            });

            setEditando(null);
            carregarClientes();

        } catch (error) {
            alert(error.message);
        }
    }

    function iniciarEdicao(cliente) {
        setForm({
            nome: cliente.nome,
            email: cliente.email,
            telefone: cliente.telefone
        });

        setEditando(cliente._id);
    }

    async function handleExcluir(id) {
        if (!window.confirm("Deseja excluir este cliente?")) return;

        try {
            await excluirCliente(id);
            carregarClientes();
        } catch (error) {
            alert(error.message);
        }
    }

    return (
        <main>
            <h1>Gerenciamento de Clientes</h1>

            <form onSubmit={handleSubmit}>
                <input
                    name="nome"
                    placeholder="Nome"
                    value={form.nome}
                    onChange={handleChange}
                    required
                />

                <input
                    name="email"
                    type="email"
                    placeholder="E-mail"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <input
                    name="telefone"
                    placeholder="Telefone"
                    value={form.telefone}
                    onChange={handleChange}
                    required
                />

                <button type="submit">
                    {editando ? "Salvar alterações" : "Cadastrar"}
                </button>

                {editando && (
                    <button
                        type="button"
                        onClick={() => {
                            setEditando(null);
                            setForm({
                                nome: "",
                                email: "",
                                telefone: ""
                            });
                        }}
                    >
                        Cancelar
                    </button>
                )}
            </form>

            <h2>Clientes cadastrados</h2>

            {clientes.map(cliente => (
                <div key={cliente._id}>
                    <h3>{cliente.nome}</h3>
                    <p>{cliente.email}</p>
                    <p>{cliente.telefone}</p>

                    <button onClick={() => iniciarEdicao(cliente)}>
                        Editar
                    </button>

                    <button onClick={() => handleExcluir(cliente._id)}>
                        Excluir
                    </button>
                </div>
            ))}
        </main>
    );
}

export default Clientes;
