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

// Aceita apenas datas reais no formato AAAA-MM-DD
const dataValida = (valor) => {
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
    const data = new Date(`${valor}T00:00:00Z`);
    return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor) && valor >= '1000-01-01';
}

export { textoValido, inteiroPositivo, lerId, dataValida };
