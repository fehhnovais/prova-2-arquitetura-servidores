# Clínica — Prova 2 Arquitetura de Servidores

## Integrantes

| Nome | RA | GitHub |
|---|---|---|
| Emilly Santos | 4023575 | @leonidas-alt |
| Fernanda Novais | 4025109 | @fehhnovais |

---

## Domínio

Sistema de clínica médica. Entidades: **Usuário**, **Médico** (1×N com Usuário), **Especialidade**, com relação N×N médico↔especialidade e chat em tempo real por sala de médico.

---

## Como subir

### 1. Configurar variáveis

```bash
cp .env.example .env
# Edite o .env se necessário (JWT_SECRET em especial)
```

### 2. Subir tudo

```bash
docker compose up -d --build
```

O Vite compila automaticamente o frontend dentro do container e escreve no `public-volume`. O Nginx serve esse volume. Não é necessário nenhum `npm run build` local.

### 3. Migrations, seed e reindexação

```bash
# Criar tabelas
docker compose run --rm nodecommand-container node _command.js migrate

# Popular dados de teste (cria admin@clinica.com / senha123)
docker compose run --rm nodecommand-container node _command.js seed

# Indexar médicos no Elasticsearch (workers precisam estar rodando)
docker compose run --rm nodecommand-container node _command.js reindex
```

### 4. Acesso

| Serviço | URL |
|---|---|
| Frontend | http://localhost:8080/login.html |
| Grafana | http://localhost:3003 (usuário `admin`, senha `GRAFANA_ADMIN_PASSWORD` do `.env`) |
| MCP (Streamable HTTP) | http://localhost:3002/mcp |

Portas publicadas: 8080 (Nginx), 3002 (MCP, o harness de IA precisa alcançar), 3003 (Grafana). Nenhuma outra porta é publicada; o painel do RabbitMQ fica fechado.

**Usuário de teste:** `admin@clinica.com` / `senha123`

---

## Verificações de segurança de rede

### Postgres sem porta publicada no host

```bash
nc -zv localhost 5432   # deve recusar
nc -zv localhost 9200   # Elasticsearch — deve recusar
nc -zv localhost 6379   # Redis — deve recusar
```

### Nginx não alcança o Postgres (não está na data-network)

```bash
docker compose exec nginx-container nc -zv postgres-container 5432   # falha
```

### nodeweb alcança o Postgres (é ponte)

```bash
docker compose exec nodeweb-container nc -zv postgres-container 5432  # conecta
```

### Inspecionar redes

```bash
docker network inspect prova-2-arquitetura-servidores_edge-network
docker network inspect prova-2-arquitetura-servidores_data-network
```

---

## Logs dos workers

```bash
docker compose logs -f nodeworkersavemessage-container
docker compose logs -f nodeworkersyncelastic-container
```

---

## MCP

```bash
# Listar tools
curl -s http://localhost:3002/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# Chamar uma tool
curl -s http://localhost:3002/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_medico","arguments":{"q":"cardiologia"}}}'
```

Para usar num harness (Kiro, Claude, Cursor), registre o servidor MCP por URL: `http://localhost:3002/mcp`.

---

## Estrutura

```
├── _web.js              # Entrypoint HTTP (Controllers)
├── _websocket.js        # Entrypoint WebSocket (Events)
├── _worker.js           # Entrypoint Worker (Jobs)
├── _command.js          # Entrypoint Command
├── _mcp.js              # Entrypoint MCP (Tools)
├── app/
│   ├── Http/Controllers/
│   ├── Http/Middlewares/
│   ├── Events/Chat/      # 3 Events
│   ├── Jobs/             # SaveMessageJob, SyncElasticJob
│   ├── Commands/         # migrate, seed, reindex
│   ├── Tools/            # buscar_medico, listar_especialidades, ultimas_mensagens_da_sala
│   ├── Services/
│   └── Models/
├── utils/               # createEvent, createJob, createTool, createCommand, loaders
├── resources/           # Fonte TypeScript/React (compilado pelo Vite)
├── docker/              # Dockerfiles, nginx, prometheus, grafana
├── docs/                # modelo.md, arquitetura.md
└── docker-compose.yml
```

---

## Prova do volume estático

```bash
# Derruba tudo e apaga volumes
docker compose down -v

# Sobe novamente — o Vite recompila e o site aparece sozinho
docker compose up -d --build
```

Aguarde ~30s para o Vite terminar o build e acesse http://localhost:8080/login.html.
