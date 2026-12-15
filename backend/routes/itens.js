import express from 'express';
import { listar, buscar, cadastrar, atualizar, remover, comprar } from '../controllers/itens.js';
import { somenteAdmin } from '../auth/jwt.js';

const router = express.Router();
router.get('/', listar);
router.get('/:id', buscar);
// qualquer usuário logado pode finalizar o próprio pedido
router.post('/comprar', comprar);
// só o administrador altera dados
router.post('/', somenteAdmin, cadastrar);
router.put('/:id', somenteAdmin, atualizar);
router.delete('/:id', somenteAdmin, remover);
export default router;
