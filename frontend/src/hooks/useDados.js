import { useCallback, useEffect, useState } from "react";

// Carrega dados assíncronos ao montar (ou quando `buscar`/`chave` mudam).
// `buscar` deve ser estável (função fora do componente ou useCallback).
// Chame `recarregar()` depois de uma alteração para atualizar a lista.
export function useDados(buscar, inicial, chave = 0) {
    const [dados, setDados] = useState(inicial);
    const [erro, setErro] = useState("");
    const [carregado, setCarregado] = useState(false);
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let ativo = true;

        buscar()
            .then((resultado) => {
                if (!ativo) return;
                setDados(resultado);
                setErro("");
                setCarregado(true);
            })
            .catch((e) => {
                if (!ativo) return;
                setErro(e.message);
                setCarregado(true);
            });

        return () => {
            ativo = false;
        };
    }, [buscar, chave, tentativa]);

    const recarregar = useCallback(() => setTentativa((n) => n + 1), []);

    return { dados, erro, carregado, recarregar };
}
