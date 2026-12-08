import 'dotenv/config';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: 'utf8mb4',
    dateStrings: true,     // DATE chega como 'AAAA-MM-DD', sem erro de fuso
    decimalNumbers: true,  // DECIMAL chega como número
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default pool;
