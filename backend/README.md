# NyxBook API

API do NyxBook: acervo de livros, empréstimos e devoluções.
Feita com NestJS, Fastify, Sequelize e PostgreSQL.

## Como rodar

### Docker (API + PostgreSQL)

Na raiz do repositório:

```bash
./scripts/gen-dev-certs.sh     # só na primeira vez: certificado HTTPS local
docker compose up -d --build
```

- Aplicação: https://localhost:3000. O nginx manda `/` para o frontend e `/api` para a API. O certificado é autoassinado, então o navegador mostra um aviso: clique em "Avançado" e depois em "Continuar".
- API direto, sem nginx: http://localhost:9000/api
- Swagger: http://localhost:9000/api/docs (os campos já vêm editáveis: preencha e clique em **Execute**)
- OpenAPI em JSON: http://localhost:9000/api/docs-json (dá para importar no Postman ou no Insomnia)
- O container aplica as migrations ao subir (`RUN_MIGRATIONS=true`) e os dados de demonstração (`RUN_SEEDS=true`). O seed roda uma vez só, porque o banco registra os seeders já executados.
- Variáveis do compose que podem ser sobrescritas: `API_PORT`, `DB_PORT_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `CORS_ORIGIN`, `APP_TIMEZONE`, `RUN_SEEDS`.

### Local (sem Docker para a API)

```bash
cp .env.example .env              # ajuste se necessário
docker compose up -d db           # ou um PostgreSQL próprio
npm install
npm run db:migrate && npm run db:seed
npm run start:dev
```

O `sequelize-cli` lê as variáveis do ambiente, não do `.env`. Com os valores
padrão não é preciso exportar nada.

## Endpoints

Todos usam o prefixo `/api`. As listagens aceitam `page` e `limit` (máx. 100) e
retornam `{ data, meta: { page, limit, total, totalPages } }`.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/books?search=&category=&available=` | Lista e pesquisa livros por título, autor ou categoria |
| GET | `/books/categories` | Categorias existentes |
| GET | `/books/:id` | Detalhe do livro |
| POST | `/books` | Cadastra um livro `{ title, author, category, year, total }`. Todos os exemplares começam disponíveis |
| PATCH | `/books/:id` | Edita o livro. Se `total` mudar, `available` é recalculado; o total não pode ficar menor que a quantidade emprestada (409) |
| DELETE | `/books/:id` | Exclusão lógica. Retorna 409 se o livro tiver empréstimos em aberto |
| GET | `/loans?search=&status=&active=&bookId=` | Lista empréstimos, mais recentes primeiro. `search` busca por solicitante ou título |
| GET | `/loans/:id` | Detalhe do empréstimo |
| POST | `/loans` | Registra um empréstimo `{ bookId, borrower, dueDate, loanDate? }` e reduz os disponíveis. Retorna 409 se não houver exemplar |
| PATCH | `/loans/:id/return` | Registra a devolução `{ returnDate? }` e devolve o exemplar ao acervo. Retorna 409 se o empréstimo já foi devolvido |
| GET | `/reports/summary` | Indicadores do acervo e dos empréstimos |
| GET | `/health` | Estado da API e do banco. Retorna 503 se o banco estiver fora |

### Regras

- As datas usam o formato `YYYY-MM-DD`.
- O `status` do empréstimo (`Emprestado`, `Atrasado` ou `Devolvido`) não é
  gravado no banco. Ele é calculado a partir de `returnDate` e `dueDate`,
  comparando com a data de hoje no fuso `APP_TIMEZONE`.
- Empréstimo e devolução rodam em transação, com lock na linha do livro. Assim,
  dois empréstimos simultâneos não conseguem levar o último exemplar.
- Livros excluídos continuam aparecendo no histórico de empréstimos (`book`).

## Banco de dados

- Migrations: `database/migrations`
- Seeders: `database/seeders`
- Configuração do CLI: `database/config.js`

O schema é controlado só pelas migrations (`synchronize: false`).
