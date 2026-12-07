import { requisicao } from "./api";

export function cadastrarUsuario(dados) {
    return requisicao("/auth/cadastro", { metodo: "POST", corpo: dados });
}

export function realizarLogin(dados) {
    return requisicao("/auth/login", { metodo: "POST", corpo: dados });
}
