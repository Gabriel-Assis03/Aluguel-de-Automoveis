import { useState } from "react";

import { useDados } from "../hooks/useDados";
import { buscarMeuCadastroAgente } from "../services/agentesService";

import PerfilAgente from "./PerfilAgente";
import Automoveis from "./Automoveis";
import Avaliacoes from "./Avaliacoes";
import PedidosAprovados from "./PedidosAprovados";
import Contratos from "./Contratos";

function AreaAgente() {
    const { dados: agente, erro, carregado, recarregar } =
        useDados(buscarMeuCadastroAgente, null);

    // Muda quando algo relevante é alterado, para as listas se atualizarem.
    const [versao, setVersao] = useState(0);
    const atualizarListas = () => setVersao((v) => v + 1);

    if (!carregado) return <p>Carregando...</p>;

    return (
        <>
            {erro && <p>{erro}</p>}

            <PerfilAgente agente={agente} aoAlterar={recarregar} />

            {agente && (
                <>
                    <hr />
                    <Avaliacoes versao={versao} aoAlterar={atualizarListas} />

                    <hr />
                    <PedidosAprovados
                        agente={agente}
                        versao={versao}
                        aoAlterar={atualizarListas}
                    />

                    <hr />
                    <Contratos
                        agente={agente}
                        versao={versao}
                        aoAlterar={atualizarListas}
                    />

                    <hr />
                    <Automoveis />
                </>
            )}
        </>
    );
}

export default AreaAgente;
