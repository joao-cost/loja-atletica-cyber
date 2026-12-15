// Entrada usada só no Docker: espera o MySQL, cria as tabelas na primeira
// subida (pelo schema.sql) e depois inicia o server.js
import 'dotenv/config';
import fs from 'node:fs';
import mysql from 'mysql2/promise';

const conectar = () => mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: true,
    multipleStatements: true
});

let conexao;
while (!conexao) {
    try {
        conexao = await conectar();
    } catch (error) {
        console.log(`Aguardando o banco: ${error.code || error.message}`);
        await new Promise(resolve => setTimeout(resolve, 3000));
    }
}

// só cria se ainda não existir, para não repor itens que foram excluídos
const [tabelas] = await conexao.query(
    "SELECT 1 FROM information_schema.tables WHERE table_schema = 'loja_cyber' AND table_name = 'itens'"
);
if (tabelas.length === 0) {
    await conexao.query(fs.readFileSync('schema.sql', 'utf8'));
    console.log('Banco criado pelo schema.sql');
}
await conexao.end();

await import('./server.js');
