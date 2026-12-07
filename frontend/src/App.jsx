import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import AreaCliente from "./pages/AreaCliente";
import AreaAgente from "./pages/AreaAgente";
import { limparSessao, lerUsuarioSalvo } from "./services/api";

function App() {
    const [tela, setTela] = useState("login");
    const [usuario, setUsuario] = useState(lerUsuarioSalvo);

    // Token expirado/inválido: volta para o login.
    useEffect(() => {
        function aoExpirar() {
            setUsuario(null);
            setTela("login");
        }

        window.addEventListener("sessao-expirada", aoExpirar);
        return () => window.removeEventListener("sessao-expirada", aoExpirar);
    }, []);

    function sair() {
        limparSessao();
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

            {usuario.perfil === "cliente" ? <AreaCliente /> : <AreaAgente />}

            <hr />

            <button onClick={sair}>
                Sair
            </button>
        </main>
    );
}

export default App;
