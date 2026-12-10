import bcrypt from 'bcryptjs';
import db from '../db/mysql.js';
import { gerarToken } from '../auth/jwt.js';

// Resposta comum a qualquer forma de login
const sessao = (usuario) => ({
    token: gerarToken(usuario),
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, cargo: usuario.cargo }
});

const login = async (req, res) => {
    const { email, senha } = req.body ?? {};

    if (typeof email !== 'string' || typeof senha !== 'string' || !email || !senha) {
        return res.status(400).json({ message: 'Informe e-mail e senha' });
    }

    try {
        const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email.trim()]);
        const usuario = rows[0];

        // quem entra só com o Google não tem senha
        if (!usuario?.senha_hash || !(await bcrypt.compare(senha, usuario.senha_hash))) {
            return res.status(401).json({ message: 'E-mail ou senha inválidos' });
        }

        res.status(200).json(sessao(usuario));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao fazer login' });
    }
}

export { login };
