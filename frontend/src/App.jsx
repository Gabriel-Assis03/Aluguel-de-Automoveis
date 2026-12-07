
import { useState } from "react";

import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Clientes from "./pages/Clientes";
import Automoveis from "./pages/Automoveis";
import Agentes from "./pages/Agentes";
import Pedidos from "./pages/Pedidos";
import Avaliacoes from "./pages/Avaliacoes";
import Contratos from "./pages/Contratos";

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
                <>
                    <Clientes />

                    <hr />

                    <Pedidos usuario={usuario} />
                </>
            )}

            {usuario.perfil === "agente" && (
                <>
                    <h2>Área do Agente</h2>

                    <Agentes />

                    <hr />

                    <Automoveis />

                    <hr />

                    <Avaliacoes usuario={usuario} />
                    
                    <hr />
                    <Contratos />
                </>
            )}

            <button onClick={sair}>
                Sair
            </button>
        </main>
    );
}

export default App;
