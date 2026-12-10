import jwt from 'jsonwebtoken';

const gerarToken = (usuario) => jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email, admin: Boolean(usuario.admin) },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
);

// Middleware: 401 se não veio token, 403 se o token é inválido ou expirou
const verificarToken = (req, res, next) => {
    const [tipo, token] = (req.headers.authorization || '').split(' ');

    if (tipo !== 'Bearer' || !token) {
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
const somenteAdmin = (req, res, next) => {
    if (!req.usuario.admin) {
        return res.status(403).json({ message: 'Acesso restrito ao administrador' });
    }
    next();
}

export { gerarToken, verificarToken, somenteAdmin };
