# Loja Atlética Cyber

FACET-SNP-310 – Trabalho Final (2026.2)

Site no ar: <https://cyberloja.hyperdynamis.com>

## Integrantes

- Fellipe Melhoranca Bicalho Tomasella – [@Fellipe-Tomasella](https://github.com/Fellipe-Tomasella)
- Inglid Pablina de Almeida Sandeski – [@inglid-sandeski](https://github.com/inglid-sandeski)
- João Vitor de Souza Costa – [@joao-cost](https://github.com/joao-cost)

## Tema, entidades e funcionalidades

Loja da Atlética Cyber: os clientes veem os itens (vestuário, ingressos, acessórios) e montam o carrinho, e o administrador gerencia itens e categorias.

| Entidade | Campos além do `id` |
| --- | --- |
| **Item** (principal) | nome, descrição, preço (decimal), estoque (inteiro), data de lançamento ou do evento (data), disponível (booleano), CEP e local de retirada, link da foto (opcional), categoria (chave estrangeira) |
| **Categoria** (secundária) | nome, descrição |

Cada item pertence a uma categoria. Uma categoria com itens não pode ser excluída, e não pode haver duas categorias com o mesmo nome. A tela de categorias mostra quantos itens cada uma tem.

Funcionalidades:

- Login com JWT, logout e sessão mantida após recarregar a página
- Telas privadas protegidas por `router.beforeEach`
- Cadastro de conta e login com Google (opcional)
- Loja com os itens disponíveis, busca por nome e categoria
- Carrinho de compras no Pinia (esvazia ao recarregar a página, sem pagamento)
- CRUD completo de itens e categorias, restrito ao administrador
- Foto nos itens por link da internet, com prévia no formulário
- Busca de itens por nome, categoria e situação (filtros feitos pela API)
- Preenchimento do local de retirada pelo CEP com a API pública [ViaCEP](https://viacep.com.br)
- Validação dos formulários e também no servidor

Tecnologias: Vue 3, Vite, Vue Router, Pinia, Vuetify, vee-validate, Node.js, Express, MySQL (`mysql2`), JWT, bcrypt e Firebase Authentication.

## Autenticação

**Opção A (JWT próprio).** A senha é gravada como hash bcrypt, e o token expira em 1 hora.

Há dois cargos, guardados na tabela `usuarios`. Todos precisam de login para ver a loja.

| Cargo | Como é criado | Pode |
| --- | --- | --- |
| `admin` | pelo `schema.sql` | usar a loja e fazer o CRUD de itens e categorias |
| `cliente` | pela tela "Criar conta" ou pelo Google | usar a loja e o carrinho |

**Para testar os CRUDs, entre com o administrador** (usuário fictício): `admin@cyber.com`, senha `123456`.
Como cliente, há o `cliente@cyber.com`, com a mesma senha.

Esse acesso vale para o banco criado na sua máquina. No site publicado, o administrador usa outra senha.

### Login com Google (opcional)

A correção não depende disso: sem configurar, o botão do Google não aparece e o login por e-mail e senha funciona normalmente.

1. Crie um projeto em <https://console.firebase.google.com> e ative o provedor **Google** em Authentication.
2. Confira se `localhost` está em Authentication → Settings → Domínios autorizados.
3. Registre um app Web e copie os dados para o `frontend/.env` (`VITE_FIREBASE_*`).
4. Coloque o id do projeto em `FIREBASE_PROJECT_ID` no `backend/.env`.

O front obtém o token do Google, a API confere com `verifyIdToken` e devolve o JWT da aplicação.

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

O `schema.sql` já cria 3 categorias (Vestuário, Ingressos e Acessórios) e estes itens de exemplo:

| Item | Categoria | Preço | Estoque | Na loja? |
| --- | --- | --- | --- | --- |
| Camiseta Oficial Cyber | Vestuário | R$ 59,90 | 40 | sim |
| Moletom Cyber | Vestuário | R$ 129,90 | 25 | sim |
| Ingresso Festa Cyber | Ingressos | R$ 35,00 | 200 | sim |
| Ingresso Intercursos Cyber | Ingressos | R$ 20,00 | 150 | sim |
| Boné Cyber | Acessórios | R$ 49,90 | 3 | sim |
| Tirante Cyber | Acessórios | R$ 15,00 | 80 | sim |
| Garrafa Térmica Cyber | Acessórios | R$ 39,90 | 30 | sim |
| Caneca Cyber 850ml | Acessórios | R$ 45,50 | 0 | não (indisponível) |

A loja mostra só os itens disponíveis; a caneca aparece apenas na tela de itens.

### Roteiro rápido de teste

1. Entre com o administrador (`admin@cyber.com` / `123456`).
2. Em **Categorias**, clique em **Nova categoria** e cadastre uma.
3. Em **Itens**, clique em **Novo item**, escolha a categoria nova e preencha o CEP para ver o local de retirada ser preenchido.
4. Tente excluir a categoria que agora tem item: a API não deixa (409).
5. Saia e entre com `cliente@cyber.com` / `123456`, ou clique em **Criar conta**.
6. Como cliente, adicione itens ao carrinho e mude as quantidades. O Boné Cyber só deixa colocar 3, que é o estoque.
7. Confira que o cliente não vê o menu de Itens e Categorias.

### Problemas comuns

- **A API fecha com "Defina JWT_SECRET no arquivo .env"**: falta copiar o `.env.example` para `.env` no back-end.
- **`Access denied for user` no terminal da API ao fazer login**: confira `DB_USER` e `DB_PASSWORD` no `backend/.env`.
- **`Unknown database 'loja_cyber'` no terminal da API**: o passo 1 não foi executado; rode o `schema.sql`.
- **A loja abre, mas não carrega os itens**: veja se a API está rodando na porta 3001 e se `VITE_API_URL` no `frontend/.env` aponta para ela.
- **Porta já em uso (`EADDRINUSE`)**: feche o outro processo ou troque `PORT` no `backend/.env` (e ajuste o `VITE_API_URL`).

## Rotas da API

Base: `http://localhost:3001`. As rotas com token exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Caminho | Descrição | Token |
| --- | --- | --- | --- |
| POST | `/login` | Recebe `email` e `senha`, devolve o token | Não |
| POST | `/login/google` | Recebe `idToken` do Firebase, devolve o token | Não |
| POST | `/usuarios` | Cadastra uma conta (`nome`, `email`, `senha`) | Não |
| GET | `/itens` | Lista itens (aceita filtros) | Sim |
| GET | `/itens/:id` | Busca um item | Sim |
| POST | `/itens` | Cadastra um item | Sim (admin) |
| PUT | `/itens/:id` | Atualiza um item | Sim (admin) |
| DELETE | `/itens/:id` | Exclui um item | Sim (admin) |
| GET | `/categorias` | Lista categorias, com o total de itens de cada uma (`totalItens`) | Sim |
| GET | `/categorias/:id` | Busca uma categoria | Sim |
| POST | `/categorias` | Cadastra uma categoria | Sim (admin) |
| PUT | `/categorias/:id` | Atualiza uma categoria | Sim (admin) |
| DELETE | `/categorias/:id` | Exclui uma categoria | Sim (admin) |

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
  "cepRetirada": "78555000",
  "localRetirada": "Sala da atlética - UNEMAT, Sinop - MT",
  "categoriaId": 1
}
```

O campo `imagem` é opcional: o link (`http` ou `https`) de uma foto, com até 500 caracteres.

Corpo de uma categoria:

```json
{
  "nome": "Vestuário",
  "descricao": "Camisetas, moletons e uniformes da atlética"
}
```

Status usados: `200`, `201`, `400` (dados inválidos), `401` (sem token, mal formado ou login errado), `403` (token inválido ou expirado, ou ação só de administrador), `404` (não encontrado), `409` (categoria com itens, nome de categoria repetido ou e-mail já cadastrado) e `500`.

## Deploy com Docker (opcional)

A pasta [deploy/](deploy/) tem a stack de produção (Docker Swarm com Traefik), com três serviços:

| Serviço | O que é | Porta |
| --- | --- | --- |
| `cyber-front` | nginx com o Vue compilado; repassa `/api` ao back-end | 80 (exposta pelo Traefik) |
| `cyber-back` | API Express | 3001 (rede interna) |
| `cyber-db` | Percona Server 8.0 (compatível com MySQL) | 3306 (rede interna) |

1. Copie `deploy/.env.example` para `deploy/.env` e preencha.
2. Gere e envie as imagens, na raiz do repositório:

   ```bash
   set -a; . deploy/.env; set +a; unset VITE_API_URL
   docker build -f deploy/Dockerfile.back -t joaovitorbr/lojinha-cyber:back .
   docker build -f deploy/Dockerfile.front --build-arg VITE_FIREBASE_API_KEY --build-arg VITE_FIREBASE_AUTH_DOMAIN --build-arg VITE_FIREBASE_PROJECT_ID --build-arg VITE_FIREBASE_APP_ID -t joaovitorbr/lojinha-cyber:front .
   docker push joaovitorbr/lojinha-cyber:back
   docker push joaovitorbr/lojinha-cyber:front
   ```

3. No Portainer, crie uma stack com [deploy/cyberloja.yaml](deploy/cyberloja.yaml) e carregue o `deploy/.env` nas variáveis.

Na primeira subida, o back-end cria as tabelas pelo `schema.sql`. Com `ADMIN_EMAIL` e `ADMIN_SENHA` preenchidos, o administrador de exemplo é substituído por essa conta.
