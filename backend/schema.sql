-- Script de criação do banco: mysql -u USUARIO -p < backend/schema.sql
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS loja_cyber CHARACTER SET utf8mb4;
USE loja_cyber;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NULL, -- vazio para quem entra com o Google
    cargo ENUM('admin', 'cliente') NOT NULL DEFAULT 'cliente'
);

CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(60) NOT NULL UNIQUE, -- não deixa repetir o nome da categoria
    descricao VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS itens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(500) NOT NULL,
    preco DECIMAL(10,2) NOT NULL DEFAULT 0,
    estoque INT NOT NULL DEFAULT 0,
    data_lancamento DATE NOT NULL,
    disponivel BOOLEAN NOT NULL DEFAULT TRUE,
    cep_retirada CHAR(8) NOT NULL,
    local_retirada VARCHAR(200) NOT NULL,
    imagem VARCHAR(500) NULL, -- link da foto na internet
    categoria_id INT NOT NULL,
    CONSTRAINT fk_itens_categoria FOREIGN KEY (categoria_id) REFERENCES categorias (id)
);

-- Administrador e cliente (fictícios), ambos com a senha 123456 (gravada como hash bcrypt):
-- admin@cyber.com (admin) e cliente@cyber.com (cliente)
-- Quem se cadastra pela aplicação é sempre cliente
INSERT IGNORE INTO usuarios (id, nome, email, cargo, senha_hash) VALUES
    (1, 'Diretoria Cyber', 'admin@cyber.com', 'admin', '$2b$10$beQaKR39Sac5pXqlxiHO.uhBHW8h/DX4cEY1uN56AI/4DWXvw6Hwu'),
    (2, 'Aluno Cyber', 'cliente@cyber.com', 'cliente', '$2b$10$beQaKR39Sac5pXqlxiHO.uhBHW8h/DX4cEY1uN56AI/4DWXvw6Hwu');

-- Dados de exemplo
INSERT IGNORE INTO categorias (id, nome, descricao) VALUES
    (1, 'Vestuário', 'Camisetas, moletons e uniformes da atlética'),
    (2, 'Ingressos', 'Entradas para festas e eventos'),
    (3, 'Acessórios', 'Canecas, tirantes, bonés e outros itens');

INSERT IGNORE INTO itens (id, nome, descricao, preco, estoque, data_lancamento, disponivel, cep_retirada, local_retirada, categoria_id, imagem) VALUES
    (1, 'Camiseta Oficial Cyber', 'Camiseta preta de algodão com o logo da atlética na frente. Tamanhos P ao GG.', 59.90, 40, '2026-08-10', TRUE, '78555000', 'Sala da atlética - UNEMAT, Sinop - MT', 1, '/produtos/camiseta.webp'),
    (2, 'Ingresso Festa Cyber', 'Entrada para a festa da Cyber, primeiro lote. Apresentar documento com foto na portaria.', 35.00, 200, '2027-03-20', TRUE, '78555000', 'Portaria do evento, Sinop - MT', 2, '/produtos/ingresso-festa.webp'),
    (3, 'Caneca Cyber 850ml', 'Caneca de alumínio personalizada, acompanha tirante. Esgotada no momento.', 45.50, 0, '2026-05-02', FALSE, '78555000', 'Sala da atlética - UNEMAT, Sinop - MT', 3, '/produtos/caneca.webp'),
    (4, 'Moletom Cyber', 'Moletom preto com capuz e bordado do gorila nas costas. Tamanhos P ao GG.', 129.90, 25, '2026-06-15', TRUE, '78555000', 'Sala da atlética - UNEMAT, Sinop - MT', 1, '/produtos/moletom.webp'),
    (5, 'Tirante Cyber', 'Tirante de tecido com o nome da atlética, para crachá ou caneca.', 15.00, 80, '2026-04-01', TRUE, '78555000', 'Sala da atlética - UNEMAT, Sinop - MT', 3, '/produtos/tirante.webp'),
    (6, 'Ingresso Intercursos Cyber', 'Entrada para os jogos do intercursos, válida para todos os dias do evento.', 20.00, 150, '2027-05-08', TRUE, '78555000', 'Ginásio da UNEMAT, Sinop - MT', 2, '/produtos/ingresso-intercursos.webp'),
    (7, 'Boné Cyber', 'Boné preto aba curva com o escudo da atlética bordado na frente.', 49.90, 3, '2026-07-01', TRUE, '78555000', 'Sala da atlética - UNEMAT, Sinop - MT', 3, '/produtos/bone.webp'),
    (8, 'Garrafa Térmica Cyber', 'Garrafa térmica de inox 500ml com o logo da atlética. Mantém a bebida gelada por até 12h.', 39.90, 30, '2026-09-01', TRUE, '78555000', 'Sala da atlética - UNEMAT, Sinop - MT', 3, '/produtos/garrafa.webp');
