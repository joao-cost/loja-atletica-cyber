import bcrypt from 'bcryptjs';
import db from '../db/mysql.js';
import { textoValido } from '../utils/validacao.js';

const validar = ({ nome, email, senha }) => {
    const erros = [];
    if (!textoValido(nome, 3, 100)) erros.push('Nome deve ter de 3 a 100 caracteres');
    if (!textoValido(email, 5, 150) || !/^\S+@\S+\.\S+$/.test(email.trim())) erros.push('E-mail inválido');
    // o bcrypt só considera os primeiros 72 bytes
    if (typeof senha !== 'string' || senha.length < 6 || Buffer.byteLength(senha) > 72) {
        erros.push('Senha deve ter de 6 a 72 caracteres');
    }
    return erros;
}

// Cadastro público de uma conta; a senha é gravada apenas como hash
const cadastrar = async (req, res) => {
    const body = req.body ?? {};
    const erros = validar(body);
    if (erros.length) return res.status(400).json({ message: erros.join('. '), erros });

    try {
        const senhaHash = await bcrypt.hash(body.senha, 10);
        const [result] = await db.query(
            'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
            [body.nome.trim(), body.email.trim(), senhaHash]
        );
        res.status(201).json({ id: result.insertId, message: 'Usuário cadastrado com sucesso' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Este e-mail já está cadastrado' });
        }
        console.error(error);
        res.status(500).json({ message: 'Erro ao cadastrar usuário' });
    }
}

export { cadastrar };
