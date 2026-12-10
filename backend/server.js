import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import index from './index.js';

if (!process.env.JWT_SECRET) {
    console.error('Defina JWT_SECRET no arquivo .env (copie o .env.example)');
    process.exit(1);
}

const app = express();

// middlewares
app.use(cors());
app.use(express.json({ limit: '1mb' })); // a foto do item vai dentro do JSON
app.use('/', index);

// rota inexistente
app.use((req, res) => {
    res.status(404).json({ message: 'Rota não encontrada' });
});

// erros não tratados (ex.: JSON mal formado no corpo da requisição)
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'JSON inválido' });
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ message: 'Requisição grande demais' });
    }
    console.error(error);
    res.status(error.status || 500).json({ message: 'Erro ao processar a requisição' });
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});
