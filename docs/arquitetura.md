# Arquitetura

Cada caixa abaixo é um serviço do `docker-compose.yml` (mesmo nome). São **duas redes**:

- **`edge-network` (fronteira)**: o que o navegador ou uma IA alcança. Só aqui existe porta publicada.
- **`data-network` (dados)**: bancos, cache, fila, workers. **Nada dela é alcançado de fora.**
- **Ponte**: `nodeweb`, `nodewebsocket`, `nodemcp` e `grafana` estão nas duas.
- O **compilador do Vite** não está em rede nenhuma (`network_mode: none`): só escreve o `public-volume`, que o Nginx lê.

## Containers, redes, portas e entrypoints

```mermaid
flowchart LR
    browser(["Navegador"])
    ia(["IA / harness MCP"])

    subgraph edge["edge-network (fronteira)"]
        nginx["nginx-container<br/>:8080 → 80"]
        hmr["nodevitehmr-container<br/>vite (HMR) :5173<br/>só no perfil dev"]
    end

    subgraph ponte["edge + data (ponte)"]
        web["nodeweb-container<br/>_web.js · Controllers<br/>:3000 (interna)"]
        ws["nodewebsocket-container<br/>_websocket.js · Events<br/>:3001 (interna)"]
        mcp["nodemcp-container<br/>_mcp.js · Tools<br/>:3003 → 3003"]
        grafana["grafana-container<br/>:3002 → 3000"]
    end

    subgraph data["data-network (dados, sem porta no host)"]
        wsave["nodeworkersavemessage-container<br/>_worker.js --queue=save-message · Jobs"]
        wsync["nodeworkersyncelastic-container<br/>_worker.js --queue=sync-elastic · Jobs"]
        cmd["nodecommand-container (efêmero)<br/>_command.js · Commands"]
        pg[("postgres-container")]
        rabbit[["rabbitmq-container<br/>painel :15672 → 15672"]]
        es[("elasticsearch-container")]
        redis[("redis-container")]
        prom["prometheus-container"]
    end

    vite["nodevitecompiler-container<br/>vite build --watch<br/>(sem rede)"]
    vol[("public-volume")]

    browser -->|":8080"| nginx
    browser -.->|":5173 dev"| hmr
    ia -->|":3003/mcp"| mcp
    browser -->|":3002"| grafana

    vite -->|"escreve"| vol
    vol -->|"lê (ro)"| nginx
    hmr -.->|"/api e /socket.io"| nginx

    nginx -->|"/api/* (tira o prefixo)"| web
    nginx -->|"/socket.io/"| ws

    web --> pg
    web --> redis
    web -->|"SyncElasticJob"| rabbit
    web -->|"GET /search"| es
    ws --> pg
    ws --> redis
    ws <-->|"exchange notifications + SaveMessageJob"| rabbit
    mcp --> pg
    mcp --> es
    rabbit -->|"fila save-message"| wsave
    rabbit -->|"fila sync-elastic"| wsync
    wsave --> pg
    wsync --> pg
    wsync -->|"único que indexa"| es
    cmd --> pg
    cmd -->|"reindex: SyncElasticJob"| rabbit
    prom -->|"GET /metrics (pull)"| web
    prom -->|"GET /metrics (pull)"| ws
    grafana --> prom
```

## Os 5 entrypoints e as unidades de execução

| Entrypoint | Container | Unidade | Pasta | Fábrica e loader |
| --- | --- | --- | --- | --- |
| `_web.js` | `nodeweb-container` | Controller (+ Middleware) | `app/Http/Controllers` | rotas em `routes/router.js` |
| `_websocket.js` | `nodewebsocket-container` | Event | `app/Events/Chat` | `createEvent` · `loadEvents` |
| `_worker.js --queue=x` | `nodeworkersavemessage-container`, `nodeworkersyncelastic-container` | Job | `app/Jobs` | `createJob` · `loadJobs` |
| `_command.js` | `nodecommand-container` | Command | `app/Commands` | `createCommand` · `loadCommands` |
| `_mcp.js` | `nodemcp-container` | Tool | `app/Tools` | `createTool` · `loadTools` |

A regra de negócio fica em `app/Services` e é compartilhada: por exemplo, o `UserSearchService` **indexa** pelo `SyncElasticJob` e **busca** pelo `SearchUsersController` e pela Tool `buscar_usuarios`; o `EnrollmentService` atende o Controller da matrícula, o Event `chat:join` e a Tool `alunos_do_curso`.

## O caminho de uma mensagem do chat

```mermaid
sequenceDiagram
    autonumber
    participant A as Navegador (aluno A)
    participant N as nginx-container
    participant W as nodewebsocket-container<br/>(Event chat:message)
    participant X as RabbitMQ<br/>exchange "notifications" (fanout)
    participant Q as fila dinâmica<br/>do servidor websocket
    participant B as Navegadores da sala
    participant S as RabbitMQ<br/>fila "save-message"
    participant K as nodeworkersavemessage-container<br/>(SaveMessageJob)
    participant P as Postgres

    A->>N: socket.emit("chat:message", { roomId, text })<br/>(cookie auth_token no handshake)
    N->>W: /socket.io/ (Upgrade)
    W->>X: notify("chat:message", { roomId, userId, name, text })
    X->>Q: cópia para a fila de cada servidor websocket
    Q->>W: entrega
    W->>B: io.to("room:<roomId>").emit("chat:message")
    W->>S: SaveMessageJob.dispatch({ courseId, userId, text, sentAt })
    S->>K: consome
    K->>P: INSERT INTO messages (ChatService.saveMessage)
```

O Event **não grava nada** e **não entrega nada na tela**: só publica no exchange e despacha o Job. Quem é o usuário vem do JWT do cookie, conferido no handshake (`io.use`); `chat:join` só aceita quem tem matrícula (N×N) no curso.

## Portas publicadas

| Serviço | Porta no host | Por quê |
| --- | --- | --- |
| Nginx | 8080 | a aplicação |
| MCP | 3003 | o harness da IA conecta em `/mcp` |
| Grafana | 3002 | o painel de observabilidade |
| RabbitMQ (só o painel) | 15672 | ver as filas `save-message` e `sync-elastic` e o exchange `notifications` (a porta AMQP 5672 **não** é publicada) |
| Vite HMR | 5173 | **só no perfil `dev`** (`docker compose --profile dev up -d`): recarga na hora ao editar `resources/`. O `docker compose up` normal **não** sobe este container |

Postgres, Elasticsearch, Redis e Prometheus **não** têm `ports:`.
