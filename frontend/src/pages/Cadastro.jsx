
import { useState } from "react";
import { cadastrarUsuario } from "../services/authService";

function Cadastro({ irParaLogin }) {

    const [form, setForm] = useState({
        nome: "",
        email: "",
        senha: "",
        perfil: "cliente"
    });

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            await cadastrarUsuario(form);

            alert("Cadastro realizado com sucesso!");

            irParaLogin();

        } catch (error) {
            alert(error.message);
        }
    }

    return (
        <main>
            <h1>Criar conta</h1>

            <form onSubmit={handleSubmit}>

                <input
                    name="nome"
                    placeholder="Nome completo"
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
                    name="senha"
                    type="password"
                    placeholder="Senha (mínimo 6 caracteres)"
                    minLength={6}
                    value={form.senha}
                    onChange={handleChange}
                    required
                />

                <label>Tipo de usuário</label>

                <select
                    name="perfil"
                    value={form.perfil}
                    onChange={handleChange}
                >
                    <option value="cliente">Cliente</option>
                    <option value="agente">Agente</option>
                </select>

                <button type="submit">
                    Cadastrar
                </button>

            </form>

            <p>
                Já possui conta?
                <button onClick={irParaLogin}>
                    Fazer login
                </button>
            </p>
        </main>
    );
}

export default Cadastro;
