import bcrypt from 'bcryptjs';
import db from '../db/mysql.js';
import { gerarToken } from '../auth/jwt.js';
import { googleConfigurado, verificarTokenGoogle } from '../auth/firebase.js';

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

// Recebe o token do Firebase, confere no servidor e devolve o JWT da aplicação
const loginGoogle = async (req, res) => {
    if (!googleConfigurado()) {
        return res.status(503).json({ message: 'Login com Google não configurado no servidor' });
    }

    const { idToken } = req.body ?? {};
    if (typeof idToken !== 'string' || !idToken) {
        return res.status(400).json({ message: 'Token do Google não informado' });
    }

    let dados;
    try {
        dados = await verificarTokenGoogle(idToken);
    } catch (error) {
        return res.status(401).json({ message: 'Token do Google inválido ou expirado' });
    }
    if (!dados.email || !dados.email_verified || dados.firebase?.sign_in_provider !== 'google.com') {
        return res.status(401).json({ message: 'Conta Google não verificada' });
    }

    try {
        // cria como cliente no primeiro acesso; se já existe, o cargo é mantido.
        // A senha do cliente é apagada, pois o Google comprovou quem é o dono do e-mail.
        // A do administrador fica, já que essa conta não é criada pelo cadastro público.
        await db.query(
            `INSERT INTO usuarios (nome, email) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE senha_hash = IF(cargo = 'admin', senha_hash, NULL)`,
            [(dados.name || dados.email).slice(0, 100), dados.email]
        );
        const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [dados.email]);
        res.status(200).json(sessao(rows[0]));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao fazer login com Google' });
    }
}

export { login, loginGoogle };
