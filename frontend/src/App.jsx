
import { useState } from "react";

import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Clientes from "./pages/Clientes";

function App() {

    const [tela, setTela] = useState("login");

    const [usuario, setUsuario] = useState(() => {
        const salvo = localStorage.getItem("usuario");
        return salvo ? JSON.parse(salvo) : null;
    });

    function sair() {
        localStorage.removeItem("usuario");
        setUsuario(null);
        setTela("login");
    }

    if (!usuario) {
        return tela === "cadastro" ? (
            <Cadastro irParaLogin={() => setTela("login")} />
        ) : (
            <Login
                aoEntrar={setUsuario}
                irParaCadastro={() => setTela("cadastro")}
            />
        );
    }

    return (
        <main>
            <h1>Bem-vindo, {usuario.nome}!</h1>

            <p>Perfil: {usuario.perfil}</p>

            {usuario.perfil === "cliente" && (
                <Clientes />
            )}

            {usuario.perfil === "agente" && (
                <h2>Área do Agente</h2>
            )}

            <button onClick={sair}>
                Sair
            </button>
        </main>
    );
}

export default App;
