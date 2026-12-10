import express from 'express';
import { listar, buscar, cadastrar, atualizar, remover } from '../controllers/categorias.js';
import { somenteAdmin } from '../auth/jwt.js';

const router = express.Router();
router.get('/', listar);
router.get('/:id', buscar);
// só o administrador altera dados
router.post('/', somenteAdmin, cadastrar);
router.put('/:id', somenteAdmin, atualizar);
router.delete('/:id', somenteAdmin, remover);
export default router;
