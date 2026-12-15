// Entrada usada só no Docker: espera o MySQL, cria as tabelas na primeira
// subida (pelo schema.sql) e depois inicia o server.js
import 'dotenv/config';
import fs from 'node:fs';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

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
// banco criado por uma versão sem cargos ganha a coluna
const [colunas] = await conexao.query("SHOW COLUMNS FROM loja_cyber.usuarios LIKE 'cargo'");
if (colunas.length === 0) {
    await conexao.query(
        "ALTER TABLE loja_cyber.usuarios ADD cargo ENUM('admin', 'cliente') NOT NULL DEFAULT 'cliente'"
    );
}

// banco criado antes das fotos de exemplo: preenche uma única vez
const [[{ comFoto }]] = await conexao.query('SELECT COUNT(*) AS comFoto FROM loja_cyber.itens WHERE imagem LIKE "/produtos/%"');
if (comFoto === 0) {
    for (const [id, foto] of [[1, 'camiseta'], [2, 'ingresso-festa'], [3, 'caneca'], [4, 'moletom'], [5, 'tirante'], [6, 'ingresso-intercursos'], [7, 'bone'], [8, 'garrafa']]) {
        await conexao.query('UPDATE loja_cyber.itens SET imagem = ? WHERE id = ? AND imagem IS NULL', [`/produtos/${foto}.webp`, id]);
    }
}

// No site publicado o administrador não pode ser o de exemplo, cuja senha está no README
const { ADMIN_EMAIL, ADMIN_SENHA } = process.env;
if (ADMIN_EMAIL && ADMIN_SENHA) {
    const hash = await bcrypt.hash(ADMIN_SENHA, 10);
    await conexao.query(
        `INSERT INTO loja_cyber.usuarios (nome, email, cargo, senha_hash) VALUES ('Diretoria Cyber', ?, 'admin', ?)
         ON DUPLICATE KEY UPDATE cargo = 'admin', senha_hash = ?`,
        [ADMIN_EMAIL, hash, hash]
    );
    if (ADMIN_EMAIL !== 'admin@cyber.com') {
        await conexao.query("DELETE FROM loja_cyber.usuarios WHERE email = 'admin@cyber.com'");
    }
    console.log('Administrador do site configurado');
} else {
    console.log('ATENÇÃO: defina ADMIN_EMAIL e ADMIN_SENHA para trocar o administrador de exemplo');
}
await conexao.end();

await import('./server.js');
