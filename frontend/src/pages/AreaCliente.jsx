import { useDados } from "../hooks/useDados";
import { buscarMeuCadastro } from "../services/clientesService";

import PerfilCliente from "./PerfilCliente";
import Automoveis from "./Automoveis";
import Pedidos from "./Pedidos";

function AreaCliente() {
    const { dados: cliente, erro, carregado, recarregar } =
        useDados(buscarMeuCadastro, null);

    if (!carregado) return <p>Carregando...</p>;

    return (
        <>
            {erro && <p>{erro}</p>}

            <PerfilCliente cliente={cliente} aoAlterar={recarregar} />

            {cliente && (
                <>
                    <hr />
                    <Pedidos />

                    <hr />
                    <Automoveis />
                </>
            )}
        </>
    );
}

export default AreaCliente;
