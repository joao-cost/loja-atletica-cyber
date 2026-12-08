import express from 'express';
import categorias from './routes/categorias.js';
import itens from './routes/itens.js';

const router = express.Router();

router.use('/categorias', categorias);
router.use('/itens', itens);

export default router;
