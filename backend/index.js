import express from 'express';
import auth from './routes/auth.js';
import usuarios from './routes/usuarios.js';
import categorias from './routes/categorias.js';
import itens from './routes/itens.js';
import { verificarToken } from './auth/jwt.js';

const router = express.Router();

// rotas públicas: login e cadastro de conta
router.use('/login', auth);
router.use('/usuarios', usuarios);

// rotas protegidas: exigem token válido (alterar dados exige também ser admin)
router.use('/categorias', verificarToken, categorias);
router.use('/itens', verificarToken, itens);

export default router;
