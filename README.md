# Prova 2 · Frontend · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Leandro Duarte | 6325072 | https://github.com/leandrotadeu210-cmyk | todo o projeto (grupo de 1 integrante): API, entrypoints, Docker, observabilidade, MCP, frontend e documentação |

## Tema

Uma **faculdade**: cada aluno tem endereços, se matricula em cursos e conversa no chat da sala de cada curso em que está matriculado.
Entidades: **User**, **Address**, **Course** (mais **Message**, do chat). Relação 1×N: **User → Address**. Relação N×N: **User ↔ Course** (pivô `user_courses`, a matrícula). Imagem: campo **`picture`** do **User** (foto de perfil).

## Como rodar (do zero)

Pré-requisito: Docker com o plugin `docker compose`.

```sh
git clone https://github.com/leandrotadeu210-cmyk/prova-2-frontend-faculdade.git
cd prova-2-frontend-faculdade
cp .env.example .env
docker compose up -d --build
docker compose run --rm nodecommand-container migrate
docker compose run --rm nodecommand-container seed
docker compose run --rm nodecommand-container reindex
```

- A primeira subida demora alguns minutos (o `npm install` roda dentro da imagem e o Elasticsearch leva de 20 a 60 s para ficar pronto).
- O `vite build` roda **dentro** do container `nodevitecompiler-container` e escreve no `public-volume`; o Nginx serve esse volume. Não existe build na máquina.
- O `reindex` só **despacha** um `SyncElasticJob` por usuário; quem indexa é o worker `nodeworkersyncelastic-container`.

Variáveis do `.env` que **precisam ser preenchidas**: **nenhuma** (o `.env.example` já vem com valores que funcionam localmente). Em produção troque `JWT_SECRET` e as senhas.

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 (abre o login) |
| Grafana | http://localhost:3002 (usuário `admin`, senha `admin`) · painel **Faculdade · API, cache e jobs** |
| Painel do RabbitMQ | http://localhost:15672 (usuário `faculdade`, senha `faculdade123`) |
| Servidor MCP | http://localhost:3003/mcp |
| Vite HMR (só desenvolvimento, perfil `dev`) | `docker compose --profile dev up -d` e depois http://localhost:5173/login.html |

## Usuário de teste

E-mail: `teste@exemplo.com` · Senha: `123456`
(todos os 21 usuários do seed usam a senha `123456`; o de teste está matriculado em *Análise e Desenvolvimento de Sistemas*, *Desenvolvimento Web* e *Banco de Dados*).

## As 9 views

| View | URL | O que mostra |
| --- | --- | --- |
| V1 Login e cadastro | `/login` | login (grava o cookie `auth_token`) e criação de conta |
| V2 Diretório | `/users` | usuários paginados, "Anterior"/"Próxima" e selo **HIT/MISS** do Redis |
| V3 Meu perfil | `/profile` | `GET /me` e `PUT /me` (formulário controlado) |
| V4 Minha foto | `/picture` | preview, validação de extensão, upload e exibição por `blob` |
| V5 Meus endereços | `/addresses` | CRUD de `/me/addresses` |
| V6 Cursos | `/courses` | CRUD de `/courses`, paginado, com selo HIT/MISS |
| V7 Minha matrícula | `/enrollment` | caixas de seleção para associar e desassociar cursos (N×N) |
| V8 Busca | `/search` | busca com debounce de 300 ms no Elasticsearch |
| V9 Chat da sala | `/chat` | sala de um curso: online, mensagens e "fulano está digitando…" |

## Como provar cada servidor

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Containers no ar | `docker compose ps` | todos `running` (nenhum `restarting`); o `nodecommand-container` só aparece durante um `run` |
| Websocket sem estado no banco | `chat:join` e `chat:typing` não gravam nada no Postgres; a lista de quem está online é estado efêmero no Redis (`presence:room:<id>`, expira sozinha). Só o `SaveMessageJob` grava mensagens | |
| Redes (fronteira e dados) | `docker network inspect prova-2-frontend-faculdade_edge-network --format '{{range .Containers}}{{.Name}} {{end}}'` e o mesmo para `_data-network` | edge: nginx, nodeweb, nodewebsocket, nodemcp, grafana · data: nodeweb, nodewebsocket, nodemcp, grafana, os 2 workers, postgres, rabbitmq, elasticsearch, redis, prometheus |
| Banco escondido (host) | `nc -zv localhost 5432` · `nc -zv localhost 9200` · `nc -zv localhost 6379` | `Connection refused` nos três |
| Nginx não alcança os dados | `docker compose exec nginx-container nc -zv -w 3 postgres_host 5432` | falha (`bad address 'postgres_host'`): o Nginx não está na data-network |
| A ponte alcança | `docker compose exec nodeweb-container node -e "require('net').connect(5432,'postgres_host').on('connect',()=>{console.log('conectou');process.exit(0)})"` | `conectou` |
| Volume de estáticos | `docker compose down -v && docker compose up -d --build` (e depois migrate, seed e reindex) | o site volta sozinho em http://localhost:8080: o Vite recompila para o `public-volume` |
| `/metrics` fechado | `curl -i http://localhost:8080/api/metrics` | `404`; o Prometheus coleta direto em `nodeweb_host:3000/metrics` pela data-network |
| Fila e worker (Elastic) | `docker compose run --rm nodecommand-container reindex` e `docker compose logs nodeworkersyncelastic-container` | `SyncElasticJob: usuário 1 → created` … (um por usuário) |
| Fila e worker (chat) | mandar uma mensagem na V9 e `docker compose logs nodeworkersavemessage-container` | `SaveMessageJob: mensagem N do usuário X salva na sala Y` |
| Websocket | duas abas (ou duas janelas anônimas com usuários diferentes, ex. `teste@exemplo.com` e `ana.souza@exemplo.com`) logadas no `/chat`, mesma sala (*Análise e Desenvolvimento de Sistemas*) | a mensagem e o "digitando…" aparecem nas duas; a lista de online mostra os dois |
| Só quem tem a N×N entra | na V7, desmarcar um curso e tentar entrar na sala dele pelo chat | a sala some da lista; o servidor responde `chat:error` |
| Elasticsearch | V8 (`/search`) digitando `ana souza` ou com erro de digitação `ana sousa` | resultados; ou `curl -s -b "auth_token=<token>" "http://localhost:8080/api/search/users?q=bruno"` |
| Cache Redis | `curl -s -o /dev/null -D - -b "auth_token=<token>" "http://localhost:8080/api/courses?page=1&limit=5"` duas vezes | `X-Cache: MISS` e depois `X-Cache: HIT`; depois de criar um curso volta a `MISS` |
| MCP `tools/list` | ver abaixo | as 4 Tools |
| MCP `tools/call` | ver abaixo | a lista de cursos em JSON |
| Observabilidade | abrir o Grafana e navegar pela aplicação | gráficos de req/s por rota, taxa de erro 4xx/5xx, taxa de acerto do cache, latência p95 e jobs despachados (o Prometheus coleta o `nodeweb` e o `nodewebsocket`) |

Para pegar um token para os `curl` (o login devolve o token; o navegador o guarda no cookie `auth_token`):

```sh
TOKEN=$(curl -s -X POST http://localhost:8080/api/login -d "email=teste@exemplo.com&password=123456" | sed -E 's/.*"token":"([^"]+)".*/\1/')
curl -s -b "auth_token=$TOKEN" http://localhost:8080/api/me
```

### MCP

```sh
# tools/list: as Tools que a IA enxerga
curl -s -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'

# tools/call: chama uma Tool
curl -s -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"listar_cursos","arguments":{"nome":"web"}}}'
```

| Tool | Quando a IA usa | Service reaproveitado |
| --- | --- | --- |
| `buscar_usuarios` | procurar uma pessoa por nome ou e-mail (tolera erro de digitação) | `UserSearchService.search` (o mesmo da V8) |
| `listar_cursos` | quais cursos existem, professor, carga horária, descobrir o id | `CourseService.listByName` |
| `alunos_do_curso` | quem está matriculado num curso | `EnrollmentService.studentsOf` |
| `ultimas_mensagens_da_sala` | o que foi conversado na sala de um curso | `ChatService.lastMessages` |

Para conectar num harness (Claude Code, por exemplo): `claude mcp add --transport http faculdade http://localhost:3003/mcp`.
Pergunta de exemplo: *"Quem está matriculado em Desenvolvimento Web e o que foi falado por último na sala?"*: a IA chama `listar_cursos` (para achar o id), depois `alunos_do_curso` e `ultimas_mensagens_da_sala`.

## Unidades de execução

| Entrypoint | Container | Unidade | Arquivos |
| --- | --- | --- | --- |
| `_web.js` | `nodeweb-container` | Controller | `app/Http/Controllers/**` (26 controllers finos) e `app/Http/Middlewares/*` |
| `_websocket.js` | `nodewebsocket-container` | Event | `app/Events/Chat/ChatJoinEvent.js`, `ChatMessageEvent.js`, `ChatTypingEvent.js` |
| `_worker.js --queue=save-message` | `nodeworkersavemessage-container` | Job | `app/Jobs/SaveMessageJob.js` |
| `_worker.js --queue=sync-elastic` | `nodeworkersyncelastic-container` | Job | `app/Jobs/SyncElasticJob.js` |
| `_command.js` | `nodecommand-container` | Command | `app/Commands/MigrateCommand.js`, `MigrateRollbackCommand.js`, `SeedCommand.js`, `ReindexCommand.js` |
| `_mcp.js` | `nodemcp-container` | Tool | `app/Tools/*Tool.js` (4) |

Cada unidade é criada pela fábrica (`utils/createX`) e encontrada pelo loader (`utils/loadX`): unidade nova = arquivo novo. A regra de negócio está em `app/Services` e é compartilhada entre Controller, Event, Job, Command e Tool.

## API (resumo)

Contrato completo em [docs/contrato-api.md](docs/contrato-api.md). O frontend chama `/api/...`; o Nginx tira o `/api` e repassa ao Node. Tudo exige o cookie `auth_token`, menos `POST /login` e `POST /users`. As rotas `/me` tiram o usuário **só** do token.

## Checagem de tipos do frontend

```sh
docker compose exec nodeweb-container npx tsc --noEmit
```

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## O que não ficou pronto

Nada de funcionalidade. Os prints (painel do Grafana com tráfego, as duas abas no chat e a conversa com uma IA usando o MCP) não estão no repositório: os comandos para reproduzir cada prova estão nas tabelas acima.
