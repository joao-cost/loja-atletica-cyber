# Loja Atlética Cyber

FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes

- PREENCHER NOME COMPLETO – [@joao-cost](https://github.com/joao-cost)

## Tema, entidades e funcionalidades

Loja da Atlética Cyber: cadastro dos itens vendidos pela atlética (vestuário, ingressos, acessórios) e das categorias.

| Entidade | Campos além do `id` |
| --- | --- |
| **Item** (principal) | nome, descrição, preço (decimal), estoque (inteiro), data de lançamento ou do evento (data), disponível (booleano), CEP e local de retirada, categoria (chave estrangeira) |
| **Categoria** (secundária) | nome, descrição |

Cada item pertence a uma categoria. Uma categoria com itens não pode ser excluída.

Funcionalidades:

- Login com JWT, logout e sessão mantida após recarregar a página
- Telas privadas protegidas por `router.beforeEach`
- Vitrine com os itens disponíveis
- CRUD completo de itens e de categorias
- Busca de itens por nome, categoria e situação (filtros feitos pela API)
- Preenchimento do local de retirada pelo CEP com a API pública [ViaCEP](https://viacep.com.br)
- Validação dos formulários e também no servidor

Tecnologias: Vue 3, Vite, Vue Router, Pinia, Vuetify, vee-validate, Node.js, Express, MySQL (`mysql2`), JWT e bcrypt.

## Autenticação

**Opção A (JWT próprio).** A senha é gravada como hash bcrypt, e o token expira em 1 hora.

Usuário de teste (fictício), criado pelo `schema.sql`:

- E-mail: `admin@cyber.com`
- Senha: `123456`

## Como executar

Requisitos: Node.js 22.12 ou superior e MySQL 8.

1. **Banco** (na raiz do repositório):

   ```bash
   mysql -u USUARIO -p < backend/schema.sql
   ```

   No PowerShell, que não aceita `<`, use:

   ```powershell
   cmd /c "mysql -u USUARIO -p < backend/schema.sql"
   ```

2. **Back-end** (porta 3001):

   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```

   Antes do `npm run dev`, edite o `.env` com o usuário e a senha do seu MySQL (`DB_USER`, `DB_PASSWORD`) e troque o `JWT_SECRET`.

3. **Front-end** (porta 3000), em outro terminal:

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

4. Acesse <http://localhost:3000>.

## Rotas da API

Base: `http://localhost:3001`. As rotas com token exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Caminho | Descrição | Token |
| --- | --- | --- | --- |
| POST | `/login` | Recebe `email` e `senha`, devolve o token | Não |
| GET | `/itens` | Lista itens (aceita filtros) | Sim |
| GET | `/itens/:id` | Busca um item | Sim |
| POST | `/itens` | Cadastra um item | Sim |
| PUT | `/itens/:id` | Atualiza um item | Sim |
| DELETE | `/itens/:id` | Exclui um item | Sim |
| GET | `/categorias` | Lista categorias | Sim |
| GET | `/categorias/:id` | Busca uma categoria | Sim |
| POST | `/categorias` | Cadastra uma categoria | Sim |
| PUT | `/categorias/:id` | Atualiza uma categoria | Sim |
| DELETE | `/categorias/:id` | Exclui uma categoria | Sim |

Filtros de `GET /itens`, que podem ser combinados:

| Parâmetro | Exemplo |
| --- | --- |
| `nome` (parte do texto) | `nome=camiseta` |
| `categoriaId` | `categoriaId=1` |
| `disponivel` | `disponivel=true` |

Exemplo: `GET /itens?nome=cyber&categoriaId=1&disponivel=true`

Corpo de um item (`POST` e `PUT`):

```json
{
  "nome": "Camiseta Oficial Cyber",
  "descricao": "Camiseta preta com o logo da atlética",
  "preco": 59.9,
  "estoque": 40,
  "dataLancamento": "2026-08-10",
  "disponivel": true,
  "cepRetirada": "78550000",
  "localRetirada": "Sala da atlética - UNEMAT, Sinop - MT",
  "categoriaId": 1
}
```

Corpo de uma categoria:

```json
{
  "nome": "Vestuário",
  "descricao": "Camisetas, moletons e uniformes da atlética"
}
```

Status usados: `200`, `201`, `400` (dados inválidos), `401` (sem token, mal formado ou login errado), `403` (token inválido ou expirado), `404` (não encontrado), `409` (categoria com itens) e `500`.
