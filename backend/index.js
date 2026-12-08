import express from 'express';
import categorias from './routes/categorias.js';

const router = express.Router();

router.use('/categorias', categorias);

export default router;
