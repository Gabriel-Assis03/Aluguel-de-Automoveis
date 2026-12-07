// "2026-12-10" -> "10/12/2026"
export function formatarData(texto) {
    if (!texto) return "-";
    const data = new Date(`${texto}T00:00:00`);
    return isNaN(data.getTime()) ? texto : data.toLocaleDateString("pt-BR");
}

// Data/hora ISO -> "10/12/2026 14:30"
export function formatarDataHora(valor) {
    if (!valor) return "-";
    const data = new Date(valor);
    return isNaN(data.getTime()) ? String(valor) : data.toLocaleString("pt-BR");
}

export function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

export function formatarCpf(cpf) {
    const d = String(cpf || "").replace(/\D/g, "");
    return d.length === 11
        ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
        : cpf || "-";
}

export function formatarCnpj(cnpj) {
    const d = String(cnpj || "").replace(/\D/g, "");
    return d.length === 14
        ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5")
        : cnpj || "-";
}

export function formatarEndereco(endereco) {
    if (!endereco) return "-";
    if (typeof endereco === "string") return endereco;

    const { rua, numero, bairro, cidade, estado, cep } = endereco;
    const linha1 = [rua, numero].filter(Boolean).join(", ");
    const linha2 = [bairro, cidade, estado].filter(Boolean).join(" - ");

    return [linha1, linha2, cep].filter(Boolean).join(" | ");
}
