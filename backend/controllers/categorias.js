import db from '../db/mysql.js';
import { textoValido, lerId } from '../utils/validacao.js';

const SELECT = 'SELECT id, nome, descricao FROM categorias';

// Confere o corpo da requisição e devolve a lista de erros
const validar = (body) => {
    const erros = [];
    if (!textoValido(body.nome, 3, 60)) erros.push('Nome deve ter de 3 a 60 caracteres');
    if (!textoValido(body.descricao, 1, 200)) erros.push('Descrição é obrigatória (até 200 caracteres)');
    return erros;
}

const listar = async (req, res) => {
    try {
        // traz junto quantos itens cada categoria tem
        const [rows] = await db.query(`
            SELECT c.id, c.nome, c.descricao, COUNT(i.id) AS totalItens
            FROM categorias c
            LEFT JOIN itens i ON i.categoria_id = c.id
            GROUP BY c.id, c.nome, c.descricao
            ORDER BY c.nome`);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao listar categorias' });
    }
}

const buscar = async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id inválido' });

    try {
        const [rows] = await db.query(`${SELECT} WHERE id = ?`, [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Categoria não encontrada' });
        res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar categoria' });
    }
}

const cadastrar = async (req, res) => {
    const body = req.body ?? {};
    const erros = validar(body);
    if (erros.length) return res.status(400).json({ message: erros.join('. '), erros });

    try {
        const [result] = await db.query(
            'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
            [body.nome.trim(), body.descricao.trim()]
        );
        res.status(201).json({ id: result.insertId, message: 'Categoria cadastrada com sucesso' });
    } catch (error) {
        // o nome da categoria é único no banco
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Já existe uma categoria com esse nome' });
        }
        console.error(error);
        res.status(500).json({ message: 'Erro ao cadastrar categoria' });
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
            'UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?',
            [body.nome.trim(), body.descricao.trim(), id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Categoria não encontrada' });
        res.status(200).json({ message: 'Categoria atualizada com sucesso' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Já existe uma categoria com esse nome' });
        }
        console.error(error);
        res.status(500).json({ message: 'Erro ao atualizar categoria' });
    }
}

const remover = async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id inválido' });

    try {
        const [result] = await db.query('DELETE FROM categorias WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Categoria não encontrada' });
        res.status(200).json({ message: 'Categoria removida com sucesso' });
    } catch (error) {
        // a chave estrangeira impede excluir uma categoria que tem itens
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({ message: 'Esta categoria possui itens. Exclua ou mova os itens antes.' });
        }
        console.error(error);
        res.status(500).json({ message: 'Erro ao remover categoria' });
    }
}

export { listar, buscar, cadastrar, atualizar, remover };
