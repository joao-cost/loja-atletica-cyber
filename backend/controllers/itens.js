import db from '../db/mysql.js';
import { textoValido, inteiroPositivo, lerId, dataValida } from '../utils/validacao.js';

// select base com o nome da categoria junto
const SELECT = `
    SELECT i.id, i.nome, i.descricao, i.preco, i.estoque, i.data_lancamento AS dataLancamento,
           i.disponivel, i.cep_retirada AS cepRetirada, i.local_retirada AS localRetirada, i.imagem,
           i.categoria_id AS categoriaId, c.nome AS categoriaNome
    FROM itens i
    INNER JOIN categorias c ON c.id = i.categoria_id`;

// o MySQL guarda BOOLEAN como 0/1
const formatar = (item) => ({ ...item, disponivel: Boolean(item.disponivel) });

// a foto é um link da internet (http ou https) ou uma das fotos de exemplo do front (/produtos/)
const linkValido = (valor) => typeof valor === 'string' && valor.length <= 500
    && /^(https?:\/\/\S+|\/produtos\/[\w-]+\.webp)$/i.test(valor);

const validar = (body) => {
    const erros = [];
    if (!textoValido(body.nome, 3, 100)) erros.push('Nome deve ter de 3 a 100 caracteres');
    if (!textoValido(body.descricao, 1, 500)) erros.push('Descrição é obrigatória (até 500 caracteres)');
    if (!Number.isFinite(body.preco) || body.preco < 0 || body.preco > 99999999.99) {
        erros.push('Preço deve ser um número maior ou igual a zero');
    }
    if (!Number.isInteger(body.estoque) || body.estoque < 0 || body.estoque > 1000000) {
        erros.push('Estoque deve ser um número inteiro de 0 a 1000000');
    }
    if (!dataValida(body.dataLancamento)) erros.push('Data deve ser válida, no formato AAAA-MM-DD');
    if (typeof body.disponivel !== 'boolean') erros.push('Disponível deve ser verdadeiro ou falso');
    if (typeof body.cepRetirada !== 'string' || !/^\d{8}$/.test(body.cepRetirada)) erros.push('CEP deve ter 8 dígitos');
    if (!textoValido(body.localRetirada, 3, 200)) erros.push('Local de retirada deve ter de 3 a 200 caracteres');
    if (!inteiroPositivo(body.categoriaId)) erros.push('Categoria é obrigatória');
    // a foto é opcional
    if (body.imagem && !linkValido(body.imagem)) erros.push('Link da imagem deve começar com http ou https (até 500 caracteres)');
    return erros;
}

// Valores na mesma ordem das colunas usadas no INSERT e no UPDATE
const valores = (body) => [
    body.nome.trim(), body.descricao.trim(), body.preco, body.estoque, body.dataLancamento,
    body.disponivel, body.cepRetirada, body.localRetirada.trim(), body.categoriaId, body.imagem || null
];

// Filtros combináveis: ?nome=&categoriaId=&disponivel=
// O SQL é montado só com trechos fixos; os valores vão sempre nos parâmetros (?)
const listar = async (req, res) => {
    const { nome, categoriaId, disponivel } = req.query;
    const condicoes = [];
    const parametros = [];

    if (nome) {
        if (typeof nome !== 'string') return res.status(400).json({ message: 'Filtro nome inválido' });
        condicoes.push('i.nome LIKE ?');
        parametros.push(`%${nome}%`);
    }
    if (categoriaId) {
        const id = lerId(categoriaId);
        if (!id) return res.status(400).json({ message: 'Filtro categoriaId inválido' });
        condicoes.push('i.categoria_id = ?');
        parametros.push(id);
    }
    if (disponivel) {
        if (disponivel !== 'true' && disponivel !== 'false') {
            return res.status(400).json({ message: 'Filtro disponivel deve ser true ou false' });
        }
        condicoes.push('i.disponivel = ?');
        parametros.push(disponivel === 'true');
    }

    // se nao tiver filtro nenhum, traz tudo
    const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';

    try {
        const [rows] = await db.query(`${SELECT} ${where} ORDER BY i.nome`, parametros);
        res.status(200).json(rows.map(formatar));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao listar itens' });
    }
}

const buscar = async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id inválido' });

    try {
        const [rows] = await db.query(`${SELECT} WHERE i.id = ?`, [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Item não encontrado' });
        res.status(200).json(formatar(rows[0]));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar item' });
    }
}

const cadastrar = async (req, res) => {
    const body = req.body ?? {};
    const erros = validar(body);
    if (erros.length) return res.status(400).json({ message: erros.join('. '), erros });

    try {
        const [result] = await db.query(
            `INSERT INTO itens (nome, descricao, preco, estoque, data_lancamento, disponivel,
             cep_retirada, local_retirada, categoria_id, imagem) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            valores(body)
        );
        res.status(201).json({ id: result.insertId, message: 'Item cadastrado com sucesso' });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ message: 'A categoria informada não existe' });
        }
        console.error(error);
        res.status(500).json({ message: 'Erro ao cadastrar item' });
    }
}

const atualizar = async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id inválido' });

    const body = req.body ?? {};
    const erros = validar(body);
    if (erros.length) return res.status(400).json({ message: erros.join('. '), erros });

    try {
        const [result] = await db.query(
            `UPDATE itens SET nome = ?, descricao = ?, preco = ?, estoque = ?, data_lancamento = ?,
             disponivel = ?, cep_retirada = ?, local_retirada = ?, categoria_id = ?, imagem = ? WHERE id = ?`,
            [...valores(body), id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Item não encontrado' });
        res.status(200).json({ message: 'Item atualizado com sucesso' });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ message: 'A categoria informada não existe' });
        }
        console.error(error);
        res.status(500).json({ message: 'Erro ao atualizar item' });
    }
}

const remover = async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id inválido' });

    try {
        const [result] = await db.query('DELETE FROM itens WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Item não encontrado' });
        res.status(200).json({ message: 'Item removido com sucesso' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao remover item' });
    }
}

// Finaliza o pedido: dá baixa no estoque de todos os itens, ou de nenhum
const comprar = async (req, res) => {
    const itens = req.body?.itens;
    if (!Array.isArray(itens) || itens.length === 0 || itens.length > 50
        || !itens.every(i => inteiroPositivo(i?.id) && inteiroPositivo(i?.quantidade))) {
        return res.status(400).json({ message: 'Informe os itens do pedido com id e quantidade' });
    }

    let conexao;
    try {
        // transação: se faltar estoque de um item, desfaz as baixas anteriores
        conexao = await db.getConnection();
        await conexao.beginTransaction();

        for (const { id, quantidade } of itens) {
            // o estoque nunca fica negativo, mesmo com duas compras ao mesmo tempo
            const [result] = await conexao.query(
                'UPDATE itens SET estoque = estoque - ? WHERE id = ? AND disponivel = TRUE AND estoque >= ?',
                [quantidade, id, quantidade]
            );
            if (result.affectedRows === 0) {
                await conexao.rollback();
                return res.status(409).json({ message: 'Estoque insuficiente ou item indisponível. Confira o carrinho' });
            }
        }

        await conexao.commit();
        res.status(200).json({ message: 'Pedido finalizado! Retire os itens no endereço indicado na loja' });
    } catch (error) {
        await conexao?.rollback();
        console.error(error);
        res.status(500).json({ message: 'Erro ao finalizar o pedido' });
    } finally {
        conexao?.release();
    }
}

export { listar, buscar, cadastrar, atualizar, remover, comprar };
