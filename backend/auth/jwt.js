import jwt from 'jsonwebtoken';
import db from '../db/mysql.js';

const gerarToken = (usuario) => jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email, cargo: usuario.cargo },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
);

// Middleware: 401 se não veio token, 403 se o token é inválido ou expirou
const verificarToken = (req, res, next) => {
    // o cabeçalho precisa ser exatamente "Bearer <token>"
    const partes = (req.headers.authorization || '').split(' ');
    const [tipo, token] = partes;

    if (partes.length !== 2 || tipo !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Token não informado ou mal formado' });
    }

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Token inválido ou expirado' });
    }
}

// Usado depois do verificarToken nas rotas que alteram dados
// O cargo é conferido no banco, assim uma mudança vale na hora
const somenteAdmin = async (req, res, next) => {
    try {
        const [rows] = await db.query('SELECT cargo FROM usuarios WHERE id = ?', [req.usuario.id]);
        if (rows[0]?.cargo !== 'admin') {
            return res.status(403).json({ message: 'Acesso restrito ao administrador' });
        }
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao conferir permissão' });
    }
}

export { gerarToken, verificarToken, somenteAdmin };
