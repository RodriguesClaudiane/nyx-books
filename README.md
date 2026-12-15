# NyxBook

Sistema web para gerenciar o acervo de uma biblioteca: cadastro de livros, empréstimos, devoluções e um painel com indicadores. Resolve o controle manual (planilha ou caderno) de quais exemplares estão disponíveis, emprestados ou atrasados.

O foco do projeto é a **infraestrutura**: a aplicação é separada em camadas (front, API e banco), roda em containers iguais no desenvolvimento e na produção, passa por um pipeline com testes e é publicada com HTTPS.

## Equipe

| Integrante | GitHub | Camada principal |
|---|---|---|
| Pedro Xavier | [@PdrVinicius](https://github.com/PdrVinicius) | Front (React) e seu Dockerfile, proxy reverso Nginx |
| Claudiane Rodrigues | [@RodriguesClaudiane](https://github.com/RodriguesClaudiane) | Back (API NestJS), banco PostgreSQL, testes e pipeline |
| Letícia Dias | [@Letdiasc](https://github.com/Letdiasc) | Docker e Compose (desenvolvimento e produção), integração com a Open Library |

Professor orientador: Adriano de Melo França.

## Endereços

| O quê | URL |
|---|---|
| Aplicação (HTTPS) | https://nyx-books-nginx-production.up.railway.app |
| Painel de monitoramento (Grafana) | https://nyx-books-nginx-production.up.railway.app/grafana |
| Documentação da API (Swagger) | `<URL da aplicação>/api/docs` |

## Arquitetura

```mermaid
flowchart TD
    U[Navegador] -->|HTTPS 443<br/>HTTP 80 redireciona para 443| N[nginx<br/>proxy reverso]
    N -->|/| F[frontend<br/>React estático]
    N -->|/api| A[api<br/>NestJS + Fastify]
    A -->|SQL| D[(db<br/>PostgreSQL + volume)]
    subgraph M[monitoring]
        G[Grafana<br/>painéis, com senha]
        P[Prometheus<br/>métricas]
    end
    N -->|/grafana| G
    G -->|consultas| P
    P -.->|coleta /metrics| A
    F -.->|busca de livros| OL[Open Library API<br/>externa]
```

Todos os containers ficam na mesma rede do Compose e se encontram pelo nome do serviço (`api`, `frontend`, `db`, `monitoring`). Só o Nginx publica porta no servidor.

No Railway a arquitetura é a mesma: só o serviço do Nginx tem domínio público, e ele chega à API, ao front e ao Grafana pela rede privada do projeto (`<serviço>.railway.internal`). Veja [Deploy](#deploy).

| Serviço | Imagem | Porta interna | Função |
|---|---|---|---|
| `nginx` | `nginxinc/nginx-unprivileged:1.28.0-alpine` | 8080 (HTTP) e 8443 (HTTPS) | Única porta pública. Termina o TLS, redireciona HTTP para HTTPS e encaminha `/` para o front, `/api` para a API e `/grafana` para o Grafana |
| `frontend` | `nginxinc/nginx-unprivileged:1.28.0-alpine` (build com `node:24.12.0-alpine3.22`) | 8080 | Serve o build estático do React |
| `api` | `node:24-alpine` | 9000 | API REST de livros, empréstimos, relatórios e `/api/health`. Aplica migrations ao subir |
| `db` | `postgres:17-alpine` | 5432 | Banco de dados, com os dados em volume nomeado |
| `monitoring` | `grafana/grafana:13.4.0` com o binário do `prom/prometheus:v3.17.0` | 3000 (Grafana) e 9090 (Prometheus) | Prometheus coleta a cada 15s o `/metrics` da API e do Grafana; Grafana mostra os painéis em `/grafana`, com login. Os dois no mesmo container (veja [Decisões técnicas](#decisões-técnicas)) |

Endpoints principais da API:

| Método e rota | O que faz |
|---|---|
| `GET /api/health` | Estado da API e do banco (usado pelo `HEALTHCHECK` e pelo pipeline) |
| `GET/POST /api/books`, `GET/PATCH/DELETE /api/books/:id` | CRUD do acervo, com busca e paginação |
| `GET/POST /api/loans`, `PATCH /api/loans/:id/return` | Empréstimos e devoluções |
| `GET /api/reports/summary` | Indicadores do painel |

## Tecnologias

| Camada | Tecnologia | Versão |
|---|---|---|
| Front | React + TypeScript, build com Vite | React 18.3, TypeScript 5.9, Vite 5.4 |
| Back | Node.js, NestJS com Fastify, Sequelize | Node 24, NestJS 11, Sequelize 6 |
| Banco | PostgreSQL | 17 |
| Proxy | Nginx (imagem sem root) | 1.28 |
| Testes | Jest (unitários) e `curl` (integração) | Jest 30 |
| Containers | Docker e Docker Compose | Docker 24+ com Compose v2 |
| CI/CD | GitHub Actions e GitHub Container Registry (GHCR) | |

## Pré-requisitos

- **Windows:** WSL2 com uma distribuição Linux (por exemplo Ubuntu), e o Docker Desktop com a integração WSL ligada. Rode todos os comandos dentro do terminal do WSL.
- **Linux:** Docker Engine e o plugin Docker Compose.
- **Git**.
- **OpenSSL**, para gerar o certificado local (já vem no Ubuntu e no WSL).

Confira com:

```bash
docker --version
docker compose version
git --version
openssl version
```

## Como rodar em desenvolvimento

1. Clone o repositório e entre na pasta:

   ```bash
   git clone https://github.com/RodriguesClaudiane/nyx-books.git
   cd nyx-books
   ```

2. Crie o `.env` a partir do exemplo (os valores de exemplo já funcionam no ambiente local):

   ```bash
   cp .env.example .env
   ```

3. Gere o certificado HTTPS autoassinado (só na primeira vez):

   ```bash
   ./scripts/gen-dev-certs.sh
   ```

4. Suba a stack e espere todos os containers ficarem saudáveis:

   ```bash
   docker compose up -d --build --wait
   ```

   O comando usa o `docker-compose.yml` (base) e o `docker-compose.override.yml` (desenvolvimento), que o Compose carrega automaticamente. A primeira vez demora alguns minutos por causa da instalação das dependências. No fim, os quatro containers aparecem como `Healthy`. Confira com `docker compose ps`.

5. Acesse:

   | O quê | Endereço |
   |---|---|
   | Aplicação | https://localhost:3000 |
   | Saúde da API | https://localhost:3000/api/health |
   | Swagger (API direto, sem Nginx) | http://localhost:9000/api/docs |
   | Front direto no Vite (sem Nginx) | http://localhost:5173 |
   | Banco (cliente SQL) | `localhost:5432`, usuário, senha e banco do `.env` |

   O certificado é autoassinado, então o navegador mostra um aviso: clique em **Avançado** e depois em **Continuar**.

   Ao subir, a API aplica as migrations e carrega **dados de exemplo** (livros e empréstimos), porque o `.env.example` vem com `RUN_SEEDS=true`.

6. **Altere o código e veja na hora, sem reconstruir a imagem.** As pastas `frontend/` e `backend/` são montadas dentro dos containers:

   - **Front:** edite um arquivo em `frontend/src/` (por exemplo o título em `frontend/src/pages/DevelopersPage.tsx`) e salve. O Vite atualiza o navegador em cerca de 1 segundo, sem recarregar a página.
   - **Back:** edite um arquivo em `backend/src/` e salve. O Nest recompila e reinicia a API em poucos segundos (acompanhe com `docker compose logs -f api`).

   Só é preciso reconstruir (`docker compose up -d --build`) quando mudar o `package.json` de algum dos dois. Nesse caso, use também `-V` para recriar a pasta `node_modules` do container:

   ```bash
   docker compose up -d --build -V --wait
   ```

7. **Depurar a API (opcional):** o debugger do Node fica em `127.0.0.1:9229`. No VS Code, use **Run and Debug > Attach to Node Process** apontando para essa porta.

8. Comandos úteis:

   ```bash
   docker compose ps                       # estado e saúde dos containers
   docker compose logs -f api              # logs da API
   docker compose down                     # para a stack (mantém o banco)
   docker compose down -v                  # para a stack e APAGA o banco
   ```

**Se der erro `ports are not available` ou `address already in use`:** alguma porta (3000, 5173, 5432, 9000 ou 9229) já está em uso no seu computador, por exemplo por um PostgreSQL instalado ou outro projeto. Troque a porta no `.env` (por exemplo `DB_PORT_HOST=15432` e `API_PORT=19000`) e suba de novo.

**Se o front não atualizar sozinho:** acontece quando o projeto está numa pasta do Windows (`/mnt/c/...`). O ideal é clonar dentro do WSL (`~/`). Se não der, coloque `VITE_USE_POLLING=true` no `.env`.

## Variáveis de ambiente

As variáveis ficam no arquivo `.env` na raiz, que **não vai para o Git** (está no `.gitignore`). Para criar:

```bash
cp .env.example .env
```

Em produção, troque todos os valores de exemplo, principalmente `DB_PASSWORD`.

| Nome | Função | Exemplo |
|---|---|---|
| `APP_PORT` | Porta HTTPS da aplicação em desenvolvimento | `3000` |
| `HTTP_PORT` | Porta HTTP em produção (redireciona para HTTPS) | `80` |
| `HTTPS_PORT` | Porta HTTPS em produção | `443` |
| `API_PORT` | Porta da API no `localhost`, só em desenvolvimento | `9000` |
| `DB_PORT_HOST` | Porta do banco no `localhost`, só em desenvolvimento | `5432` |
| `VITE_USE_POLLING` | Faz o Vite verificar os arquivos por polling (pastas do Windows), só em desenvolvimento | `false` |
| `CORS_ORIGIN` | Origens que podem chamar a API (separadas por vírgula) | `https://localhost:3000` |
| `APP_TIMEZONE` | Fuso usado para calcular atrasos | `America/Sao_Paulo` |
| `RUN_SEEDS` | Carrega os dados de exemplo ao subir a API | `true` (dev), `false` (produção) |
| `DB_USER` | Usuário do PostgreSQL | `nyxbook` |
| `DB_PASSWORD` | Senha do PostgreSQL | `nyxbook` em dev; em produção, uma senha forte |
| `DB_NAME` | Nome do banco | `nyxbook` |
| `GRAFANA_ADMIN_PASSWORD` | Senha do usuário `admin` do Grafana. Vazia: login desativado | `nyxbook` em dev; em produção, uma senha forte |
| `GRAFANA_ROOT_URL` | URL pública do Grafana (o Grafana confere a origem dos formulários) | `https://localhost:3000/grafana/` |
| `PROMETHEUS_PORT` | Interface do Prometheus no `localhost`, só em desenvolvimento | `9090` |
| `NGINX_CERTS_PATH` | Pasta com `fullchain.pem` e `privkey.pem` montada no Nginx | `./nginx/certs` |
| `GHCR_OWNER` | Dono das imagens no GHCR (produção) | `rodriguesclaudiane` |
| `IMAGE_TAG` | Tag das imagens usadas em produção | `latest` ou o sha do commit |

## Como rodar em produção

O Compose está dividido em arquivos:

| Arquivo | Para quê |
|---|---|
| `docker-compose.yml` | **Base**: o que é igual nos dois ambientes (serviços, variáveis, healthcheck do banco, volume, `depends_on` com `service_healthy`, `restart: unless-stopped`). Não publica portas |
| `docker-compose.override.yml` | **Desenvolvimento**: carregado automaticamente pelo `docker compose up` |
| `docker-compose.prod.yml` | **Produção**: usado junto com a base, com `-f` |
| `docker-compose.ci.yml` | Teste de integração no pipeline: a produção com as imagens construídas no runner |

Diferenças entre os ambientes:

| | Desenvolvimento | Produção |
|---|---|---|
| Imagens | Estágio `dev` dos Dockerfiles, só com as dependências | Imagens finais baixadas do GHCR, publicadas pelo pipeline (sem `build`) |
| Código | Montado em volume, com recarga automática (Vite e `nest --watch`) | Compilado dentro da imagem |
| Front | Servidor do Vite | Build estático servido por Nginx |
| Portas | Nginx em `3000`; API, debugger, Vite e banco só no `127.0.0.1` | Só o Nginx, nas portas 80 e 443 |
| HTTP | Só HTTPS na porta 3000 | Porta 80 redireciona para 443 |
| Certificado | Autoassinado (`gen-dev-certs.sh`) | Certificado do domínio, na pasta de `NGINX_CERTS_PATH` |
| Dados de exemplo | Sim (`RUN_SEEDS=true`) | Não (`RUN_SEEDS=false`) |
| Variáveis | Têm valor padrão | Obrigatórias: o Compose para com erro se faltar `DB_*` ou `CORS_ORIGIN` |

No servidor, com o `.env` de produção e os certificados no lugar:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --wait
```

Isso serve para rodar a stack de produção completa numa máquina própria. O deploy automático do pipeline vai para o Railway (veja [Deploy](#deploy)).

## Pipeline de CI/CD

Definido em [`.github/workflows/ci.yml`](.github/workflows/ci.yml). Dispara em **todo pull request** e em **todo push na `main`**. Se qualquer etapa falhar, as seguintes não rodam e o pipeline fica vermelho.

```mermaid
flowchart LR
    B[backend<br/>lint, testes, build] --> I[integration<br/>Compose + smoke test]
    F[frontend<br/>tsc + vite build] --> I
    I --> P[publish<br/>imagens no GHCR]
    P --> D[deploy<br/>Railway CLI: redeploy de API, front e Nginx]
    D --> T[post-deploy<br/>teste na URL pública do Nginx]
```

| Etapa | Quando | O que faz |
|---|---|---|
| `backend` | PR e `main` | `npm ci`, checagem de tipos (`npm run lint`), testes unitários com Jest e build |
| `frontend` | PR e `main` | `npm ci` e `npm run build` (checagem de tipos + build do Vite) |
| `integration` | PR e `main` | Constrói as imagens e sobe a stack com a configuração de **produção** no runner (`docker compose up --wait`). Roda `scripts/smoke-test.sh` (`/api/health`, front em `/`, Grafana em `/grafana`, e grava, lê e apaga um livro pela API) e confere o redirecionamento de HTTP para HTTPS. Se falhar, mostra os logs dos containers |
| `publish` | Só `main` | Build das imagens `api`, `frontend` e `nginx` e push para o GHCR com as tags `<sha do commit>` e `latest`. A imagem da API leva o sha em `APP_VERSION` |
| `deploy` | Só `main` | Instala a Railway CLI e roda `railway redeploy --from-source` nos serviços `nyx-books-api`, `nyx-books-frontend` e `nyx-books-nginx` (nessa ordem), que baixam de novo as imagens `latest` do GHCR |
| `post-deploy` | Depois do deploy | Pela URL pública do Nginx: espera `/api/health` responder com o sha do commit (`version`), roda `scripts/smoke-test.sh --read-only` (API, banco, front, Grafana e leitura de livros) e confere se HTTP redireciona para HTTPS |

O `post-deploy` só testa a URL pública quando a variável `APP_URL` está configurada no environment `production`; sem ela, o job termina com um aviso.

## Testes

**Testes unitários do back** (Jest), em `backend/src/**/*.spec.ts`:

```bash
cd backend
npm ci
npm test
```

Cobrem:
- `/api/health`: responde `ok` com o banco no ar e 503 quando o banco cai;
- serviço de livros: cadastro com todos os exemplares disponíveis, paginação, livro inexistente (404), recálculo dos disponíveis ao mudar o total, bloqueio de redução abaixo dos emprestados e bloqueio de exclusão com empréstimo em aberto;
- paginação e busca: cálculo de páginas e escape dos curingas do `LIKE`.
- `/metrics`: métricas do processo no formato do Prometheus e o histograma de requisições HTTP por rota.

**Teste de integração**, com a stack de desenvolvimento rodando:

```bash
./scripts/smoke-test.sh                                    # https://localhost:3000 (desenvolvimento)
./scripts/smoke-test.sh https://SEU-DOMINIO --read-only    # só leitura, para produção
```

Ele verifica a saúde da API e do banco, o front e o Grafana pelo Nginx e uma gravação e leitura real no banco pela API.

## Deploy

A aplicação roda no **Railway**, a partir das imagens publicadas pelo pipeline no GHCR. O GitHub Actions não faz build no Railway: ele publica as imagens e manda o Railway fazer o redeploy pela CLI.

```mermaid
flowchart TD
    U[Navegador] -->|HTTPS<br/>HTTP redireciona para HTTPS| E[Borda do Railway<br/>TLS]
    E -->|HTTP 8080| N[nyx-books-nginx<br/>único domínio público]
    N -->|/ via rede privada| F[nyx-books-frontend:8080]
    N -->|/api via rede privada| A[nyx-books-api:9000]
    A -->|rede privada| D[(Postgres + volume)]
    N -->|/grafana via rede privada| M[nyx-books-monitoring<br/>Grafana :3000 + Prometheus :9090]
    M -.->|/metrics via rede privada| A
```

A **mesma imagem do Nginx** serve o Compose e o Railway. Na subida do container, o entrypoint da imagem lê o DNS do `/etc/resolv.conf` (`NGINX_ENTRYPOINT_LOCAL_RESOLVERS`) e gera a configuração a partir de [`nginx/templates/gateway.conf.template`](nginx/templates/gateway.conf.template):

| Variável | Compose (padrão da imagem) | Railway |
|---|---|---|
| `NGINX_SERVERS` | `compose`: TLS no Nginx, 8080 redireciona e 8443 serve | `railway`: HTTP na 8080, o TLS fica na borda do Railway |
| `API_UPSTREAM` | `api:9000` | `${{nyx-books-api.RAILWAY_PRIVATE_DOMAIN}}:9000` |
| `FRONTEND_UPSTREAM` | `frontend:8080` (no dev, `frontend:5173`) | `${{nyx-books-frontend.RAILWAY_PRIVATE_DOMAIN}}:8080` |
| `GRAFANA_UPSTREAM` | `monitoring:3000` | `${{nyx-books-monitoring.RAILWAY_PRIVATE_DOMAIN}}:3000` |

Configuração no Railway (feita uma vez), num projeto com um banco **PostgreSQL**:

1. Crie quatro serviços com origem **Docker Image** (com o Postgres, são os 5 que o plano gratuito permite): `nyx-books-api`, `nyx-books-frontend`, `nyx-books-monitoring` e `nyx-books-nginx`, com as imagens `ghcr.io/rodriguesclaudiane/<nome do serviço>:latest`. Os nomes precisam ser esses: o pipeline faz o redeploy por eles.
2. O Railway só baixa imagem privada do GHCR no plano Pro. No plano gratuito, deixe os pacotes **públicos** no GitHub (**Packages > pacote > Package settings > Change visibility**).
3. Variáveis do `nyx-books-api` (ficam no Railway, que é onde a aplicação as lê): `DB_HOST=${{Postgres.PGHOST}}`, `DB_PORT=${{Postgres.PGPORT}}`, `DB_USER=${{Postgres.PGUSER}}`, `DB_PASSWORD=${{Postgres.PGPASSWORD}}`, `DB_NAME=${{Postgres.PGDATABASE}}`, `PORT=9000` e `RUN_SEEDS=true` para carregar os livros de exemplo (os seeders registrados não rodam de novo). As migrations rodam no `docker-entrypoint.sh` a cada deploy.
4. Variáveis do `nyx-books-nginx`: `NGINX_SERVERS=railway`, `API_UPSTREAM`, `FRONTEND_UPSTREAM` e `GRAFANA_UPSTREAM` como na tabela acima. O `nyx-books-frontend` não precisa de variáveis.
5. Variáveis do `nyx-books-monitoring`: `API_TARGET=${{nyx-books-api.RAILWAY_PRIVATE_DOMAIN}}:9000`, `GF_SERVER_ROOT_URL=https://${{nyx-books-nginx.RAILWAY_PUBLIC_DOMAIN}}/grafana/` e `GF_SECURITY_ADMIN_PASSWORD`, com uma senha forte criada por quem administra o projeto. Sem essa senha o Grafana sobe com o login desativado. Sem volume: o histórico de métricas recomeça a cada deploy (retenção de 7 dias, `PROMETHEUS_RETENTION`).
6. **Domínio público só no `nyx-books-nginx`** (**Settings > Networking > Generate Domain**, porta **8080**). Os outros serviços ficam sem domínio, acessíveis apenas pela rede privada.
7. Crie um **token de conta** (**Account Settings > Tokens**) para o pipeline.

Configuração no GitHub, no environment **production** (**Settings > Environments > production**). Os jobs `deploy` e `post-deploy` usam esse environment, então os valores precisam estar nele, e não nos secrets do repositório:

| Tipo | Nome | Para quê |
|---|---|---|
| Secret | `RAILWAY_API_TOKEN` | Token de conta do Railway (**Account Settings > Tokens**), usado pela CLI |
| Secret | `RAILWAY_PROJECT_ID` | ID do projeto no Railway (aparece na URL, depois de `/project/`) |
| Variable | `APP_URL` | URL pública do Nginx no Railway, com `https://`; liga o teste pós deploy |

O `GITHUB_TOKEN` é criado automaticamente pelo GitHub e usado para publicar as imagens no GHCR. Sem os dois secrets do Railway, o job `deploy` falha com a mensagem dos secrets ausentes.

Usamos um token de conta, e não um token de projeto, porque a tela de token de projeto ficou bloqueada na nossa conta de teste do Railway. O token de conta dá acesso a todos os projetos da conta: revogue-o depois da avaliação.

## Monitoramento

O **Grafana** fica em `<URL da aplicação>/grafana` (em produção, https://nyx-books-nginx-production.up.railway.app/grafana), com o usuário `admin` e a senha de `GRAFANA_ADMIN_PASSWORD` (no Railway, `GF_SECURITY_ADMIN_PASSWORD`). Ele já sobe com:

- o **Prometheus** como fonte de dados;
- a pasta **NyxBook** com o painel **NyxBook - API**: alvos coletados, total de requisições, requisições por minuto e latência p95 por rota, respostas por status, erros 5xx, memória, CPU e atraso do event loop da API.

O **Prometheus** coleta a cada 15 segundos:

| Alvo | Endereço | O que traz |
|---|---|---|
| `nyxbook-api` | `api:9000/metrics` | Processo Node (CPU, memória, heap, event loop, GC) e `http_request_duration_seconds` por método, rota e status |
| `grafana` | `localhost:3000/grafana/metrics` | Métricas internas do Grafana (mesmo container) |
| `prometheus` | `localhost:9090` | O próprio Prometheus |

O `/metrics` da API fica fora do prefixo `/api`, e o Nginx bloqueia `/grafana/metrics`: as métricas só são lidas pela rede interna. O Prometheus não tem rota pública; em desenvolvimento a interface dele fica em http://localhost:9090.

Além disso:
- o endpoint `/api/health`, com o estado da API, do banco, a latência da conexão e o commit em execução (`version`);
- a página **Monitor** no front, que mostra esses dados;
- `HEALTHCHECK` em todos os containers (`docker compose ps` mostra o estado).

## Decisões técnicas

- **NestJS com Fastify:** estrutura em módulos, validação dos dados de entrada com `class-validator` e documentação Swagger gerada a partir do código. O Fastify é mais leve que o Express.
- **Migrations com Sequelize em vez de `synchronize`:** o esquema do banco é versionado no Git e aplicado de forma previsível pelo `docker-entrypoint.sh` quando a API sobe.
- **Imagens Alpine com versão fixada:** imagens menores e builds reproduzíveis. Nenhuma usa `latest`.
- **Builds multi-stage:** as ferramentas de build (TypeScript, Vite, devDependencies) ficam fora da imagem final.
- **Nada roda como root:** a API usa o usuário `node`, e o front e o proxy usam `nginx-unprivileged` (usuário 101). Por isso o Nginx escuta nas portas 8080 e 8443 dentro do container, e o Compose mapeia para 80 e 443.
- **Front estático servido por Nginx:** o React vira arquivos estáticos no build, sem servidor Node em produção.
- **Upstreams com `resolver` lido do container:** o Nginx resolve a API e o front a cada requisição (pelo DNS do Docker no Compose e pelo DNS da rede privada no Railway), então sobe mesmo que a API ainda não esteja pronta e acompanha a troca de containers e de IPs no deploy.
- **Só o Nginx exposto, também no Railway:** a API e o front não têm domínio público; o único caminho até eles é o proxy, como no Compose.
- **Prometheus e Grafana no mesmo container:** o plano gratuito do Railway limita o projeto a 5 serviços, e Postgres, API, front e Nginx já ocupam 4. A imagem `monitoring` roda os dois processos; se qualquer um terminar, o container termina junto, para o Railway (ou o Docker, com `restart: unless-stopped`) reiniciá-lo. Num plano com mais serviços, o certo é separá-los.
- **Deploy por imagem no Railway:** o Railway roda exatamente as imagens testadas no pipeline, e o `post-deploy` confere pelo `version` do `/api/health` que o commit novo está no ar. Para voltar a uma versão anterior, aponte o serviço para a tag `<sha>` desejada.

- **Compose em base + override:** o que é comum fica num arquivo só, e `docker compose up` sem parâmetros já sobe o ambiente de desenvolvimento.
- **Estágio `dev` nos Dockerfiles:** o desenvolvimento usa o mesmo Dockerfile e a mesma versão do Node da produção, só que parando antes do build.

**O que faríamos diferente:** montar o código em volume no ambiente de desenvolvimento desde o início, escrever os testes junto com a API em vez de no final, e criar o pipeline logo na primeira semana.

## Problemas encontrados

1. **Container da API não subia: `exec ./docker-entrypoint.sh: no such file or directory`.** O script foi salvo no Windows com quebra de linha CRLF, e o `#!/bin/sh` virou `#!/bin/sh\r`, um interpretador que não existe. **Solução:** `.gitattributes` com `backend/docker-entrypoint.sh text eol=lf`, para o Git sempre gravar o arquivo com LF.
2. **Erro de conexão ao abrir `http://localhost:3000`.** Com o Nginx escutando só HTTPS na porta 3000, um acesso por `http://` recebia `400 The plain HTTP request was sent to HTTPS port`. **Solução:** `error_page 497 =308 https://$http_host$request_uri;` no Nginx, que redireciona para `https://` na mesma porta. No mesmo ajuste, o front deixou de publicar porta própria e passou a ser acessado só pelo Nginx.
3. **`DELETE` e `PATCH` sem corpo retornavam 400.** O front envia `Content-Type: application/json` mesmo sem corpo, e o Fastify rejeita JSON vazio. **Solução:** um parser de JSON próprio no `main.ts`, que aceita corpo vazio e devolve 400 com mensagem clara quando o JSON é inválido.
4. **Nginx sem root não iniciava.** Na imagem `nginx-unprivileged`, o processo não pode abrir portas abaixo de 1024 nem gravar em `/var/cache` e `/run`. **Solução:** portas 8080 e 8443 dentro do container, e `pid` e diretórios temporários em `/tmp` no `nginx.conf`.

5. **`ports are not available` ao subir o ambiente de dev.** Ao limitar as portas de depuração ao `127.0.0.1`, a API e o banco não subiram: outro projeto, rodando em um segundo Docker dentro do WSL, já ocupava as portas 5432 e 9000. **Solução:** as portas de depuração são lidas do `.env` (`DB_PORT_HOST` e `API_PORT`), então basta trocá-las sem mexer no Compose.

## Custos e limpeza

O que consome recursos na nuvem:
- os serviços do Nginx, do front, da API, do monitoramento (Prometheus e Grafana) e o PostgreSQL no Railway (cobrados por uso de CPU, memória e disco, descontados dos créditos do plano);
- o domínio, se for pago.

As imagens no GHCR e os minutos do GitHub Actions são gratuitos para repositórios públicos.

Antes de começar, confira os créditos do plano do Railway e configure um **limite de gasto** (**Workspace > Usage**). **Depois da avaliação**, desligue tudo: no Railway, **apague o projeto** (**Project Settings > Danger > Delete project**), que remove os serviços e o banco, e no GitHub apague os secrets `RAILWAY_*` e revogue o token de conta (**Account Settings > Tokens**).

## Contribuição de cada integrante

> _Revisar e completar._

- **Pedro Xavier:** estrutura e telas do front (painel, livros, empréstimos, devoluções, monitor e desenvolvedores), integração do front com a API, Dockerfile do front sem root, proxy reverso Nginx em container e correção das quebras de linha do entrypoint.
- **Claudiane Rodrigues:** criação do projeto, API em NestJS (livros, empréstimos, relatórios e health), migrations e seeds do banco, correção da conexão HTTPS pelo Nginx, testes do back e pipeline de CI/CD. Fez os merges dos pull requests.
- **Letícia Dias:** primeira configuração Docker do projeto, integração com a API da Open Library, compose de produção e `.env.example`.
