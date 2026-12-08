// Funções de validação usadas pelos controllers

const textoValido = (valor, min, max) =>
    typeof valor === 'string' && valor.trim().length >= min && valor.trim().length <= max;

const inteiroPositivo = (valor) => Number.isInteger(valor) && valor > 0 && valor <= 2147483647;

// Converte o id vindo da URL; devolve null se não for um inteiro positivo
const lerId = (valor) => {
    if (typeof valor !== 'string' || !/^\d+$/.test(valor)) return null;
    const id = Number(valor);
    return inteiroPositivo(id) ? id : null;
}

export { textoValido, inteiroPositivo, lerId };
