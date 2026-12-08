import express from 'express';
import auth from './routes/auth.js';
import categorias from './routes/categorias.js';
import itens from './routes/itens.js';
import { verificarToken } from './auth/jwt.js';

const router = express.Router();

// rota pública
router.use('/login', auth);

// rotas protegidas: exigem token válido
router.use('/categorias', verificarToken, categorias);
router.use('/itens', verificarToken, itens);

export default router;
