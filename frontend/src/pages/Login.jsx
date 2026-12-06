
import { useState } from "react";
import { realizarLogin } from "../services/authService";

function Login({ aoEntrar, irParaCadastro }) {

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            const resultado = await realizarLogin({
                email,
                senha
            });

            localStorage.setItem(
                "usuario",
                JSON.stringify(resultado.usuario)
            );

            aoEntrar(resultado.usuario);

        } catch (error) {
            alert(error.message);
        }
    }

    return (
        <main>
            <h1>Login</h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="E-mail"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Senha"
                    value={senha}
                    onChange={e => setSenha(e.target.value)}
                    required
                />

                <button type="submit">
                    Entrar
                </button>
            </form>

            <p>
                Não possui cadastro?
                <button onClick={irParaCadastro}>
                    Cadastre-se
                </button>
            </p>
        </main>
    );
}

export default Login;
