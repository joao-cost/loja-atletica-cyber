import bcrypt from 'bcryptjs';
import db from '../db/mysql.js';
import { textoValido, lerId } from '../utils/validacao.js';

// a senha (hash) nunca sai da API
const SELECT = 'SELECT id, nome, email, cargo FROM usuarios';
const CARGOS = ['admin', 'cliente'];

const validar = ({ nome, email, senha, cargo }, { exigirSenha }) => {
    const erros = [];
    if (!textoValido(nome, 3, 100)) erros.push('Nome deve ter de 3 a 100 caracteres');
    if (!textoValido(email, 5, 150) || !/^\S+@\S+\.\S+$/.test(email.trim())) erros.push('E-mail inválido');
    // o bcrypt só considera os primeiros 72 bytes
    if ((exigirSenha || senha) && (typeof senha !== 'string' || senha.length < 6 || Buffer.byteLength(senha) > 72)) {
        erros.push('Senha deve ter de 6 a 72 caracteres');
    }
    if (!CARGOS.includes(cargo)) erros.push('Cargo deve ser admin ou cliente');
    return erros;
}

const responderErro = (res, error, mensagem) => {
    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Este e-mail já está cadastrado' });
    }
    console.error(error);
    res.status(500).json({ message: mensagem });
}

const inserir = async (res, dados) => {
    const erros = validar(dados, { exigirSenha: true });
    if (erros.length) return res.status(400).json({ message: erros.join('. '), erros });

    try {
        const senhaHash = await bcrypt.hash(dados.senha, 10);
        const [result] = await db.query(
            'INSERT INTO usuarios (nome, email, senha_hash, cargo) VALUES (?, ?, ?, ?)',
            [dados.nome.trim(), dados.email.trim(), senhaHash, dados.cargo]
        );
        res.status(201).json({ id: result.insertId, message: 'Usuário cadastrado com sucesso' });
    } catch (error) {
        responderErro(res, error, 'Erro ao cadastrar usuário');
    }
}

// Cadastro público: o cargo nunca vem da requisição
const cadastrar = (req, res) => inserir(res, { ...req.body, cargo: 'cliente' });

// Cadastro feito pelo administrador, que escolhe o cargo
const criar = (req, res) => inserir(res, req.body ?? {});

const listar = async (req, res) => {
    try {
        const [rows] = await db.query(`${SELECT} ORDER BY nome`);
        res.status(200).json(rows);
    } catch (error) {
        responderErro(res, error, 'Erro ao listar usuários');
    }
}

const buscar = async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id inválido' });

    try {
        const [rows] = await db.query(`${SELECT} WHERE id = ?`, [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Usuário não encontrado' });
        res.status(200).json(rows[0]);
    } catch (error) {
        responderErro(res, error, 'Erro ao buscar usuário');
    }
}

// A senha é opcional: sem ela, a atual é mantida
const atualizar = async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id inválido' });

    const body = req.body ?? {};
    const erros = validar(body, { exigirSenha: false });
    if (erros.length) return res.status(400).json({ message: erros.join('. '), erros });
    if (id === req.usuario.id && body.cargo !== 'admin') {
        return res.status(400).json({ message: 'Você não pode tirar o seu próprio cargo de administrador' });
    }

    try {
        const senhaHash = body.senha ? await bcrypt.hash(body.senha, 10) : null;
        const [result] = await db.query(
            'UPDATE usuarios SET nome = ?, email = ?, cargo = ?, senha_hash = COALESCE(?, senha_hash) WHERE id = ?',
            [body.nome.trim(), body.email.trim(), body.cargo, senhaHash, id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Usuário não encontrado' });
        res.status(200).json({ message: 'Usuário atualizado com sucesso' });
    } catch (error) {
        responderErro(res, error, 'Erro ao atualizar usuário');
    }
}

const remover = async (req, res) => {
    const id = lerId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id inválido' });
    if (id === req.usuario.id) return res.status(400).json({ message: 'Você não pode excluir a sua própria conta' });

    try {
        const [result] = await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Usuário não encontrado' });
        res.status(200).json({ message: 'Usuário removido com sucesso' });
    } catch (error) {
        responderErro(res, error, 'Erro ao remover usuário');
    }
}

export { cadastrar, criar, listar, buscar, atualizar, remover };
