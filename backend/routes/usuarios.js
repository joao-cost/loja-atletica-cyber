import express from 'express';
import { cadastrar, criar, listar, buscar, atualizar, remover } from '../controllers/usuarios.js';
import { verificarToken, somenteAdmin } from '../auth/jwt.js';

const router = express.Router();

// pública: cadastro de cliente
router.post('/', cadastrar);

// daqui para baixo, apenas o administrador
router.use(verificarToken, somenteAdmin);
router.get('/', listar);
router.get('/:id', buscar);
router.post('/admin', criar);
router.put('/:id', atualizar);
router.delete('/:id', remover);
export default router;
