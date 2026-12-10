import express from 'express';
import { login, loginGoogle } from '../controllers/auth.js';

const router = express.Router();
router.post('/', login);
router.post('/google', loginGoogle);
export default router;
