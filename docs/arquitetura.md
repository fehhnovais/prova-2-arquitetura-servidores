# Arquitetura — Clínica

## Diagrama

```mermaid
graph TB
    subgraph edge-network["edge-network (fronteira)"]
        Nginx["nginx-container\n:8080"]
        NodeWeb["nodeweb-container\n_web.js\nControllers"]
        NodeWS["nodewebsocket-container\n_websocket.js\nEvents"]
        NodeMCP["nodemcp-container\n_mcp.js\nTools\n:3002"]
        Grafana["grafana-container\n:3003"]
    end

    Browser["Navegador / IA (host)"]
    Vite["nodevitecompiler-container\nvite build --watch\n(sem rede)"]

    subgraph data-network["data-network (dados)"]
        Postgres["postgres-container"]
        Rabbit["rabbitmq-container"]
        Elastic["elasticsearch-container"]
        Redis["redis-container"]
        Prometheus["prometheus-container"]
        WorkerSave["nodeworkersavemessage-container\n_worker.js --queue=save-message\nSaveMessageJob"]
        WorkerElastic["nodeworkersyncelastic-container\n_worker.js --queue=sync-elastic\nSyncElasticJob"]
        Command["nodecommand-container\n_command.js\nCommands (efêmero)"]
    end

    subgraph volumes["volumes"]
        PublicVol["public-volume"]
    end

    Browser -->|"HTTP :8080"| Nginx
    Nginx -->|"/api/ proxy"| NodeWeb
    Nginx -->|"/socket.io/ proxy"| NodeWS
    Nginx -->|"static /var/www/public"| PublicVol
    Vite -->|"vite build →"| PublicVol

    NodeWeb --> Postgres
    NodeWeb --> Redis
    NodeWeb -->|"dispatch job"| Rabbit
    NodeWS --> Rabbit
    NodeWS -->|"chat:join confere N×N"| Postgres
    Browser -->|"MCP HTTP :3002"| NodeMCP
    Browser -->|":3003"| Grafana
    Command --> Postgres
    Command -->|"reindex despacha jobs"| Rabbit
    NodeMCP --> Elastic
    NodeMCP --> Postgres

    Rabbit --> WorkerSave
    Rabbit --> WorkerElastic
    WorkerSave --> Postgres
    WorkerElastic --> Elastic

    Prometheus -->|"pull /metrics"| NodeWeb
    Grafana --> Prometheus
```

## Caminho de uma mensagem de chat

```
Navegador
  → socket.io (chat:message) → nodewebsocket-container
    → publish no exchange "notifications" (RabbitMQ fanout)
      → fila dinâmica → nodewebsocket entrega aos clientes conectados (em tempo real)
    → dispatch na fila "save-message"
      → nodeworkersavemessage-container
        → SaveMessageJob → MessageService → Postgres
```

## Entrypoints e suas unidades

| Entrypoint | Container | Unidade | Pasta |
|---|---|---|---|
| `_web.js` | `nodeweb-container` | Controller | `app/Http/Controllers/` |
| `_websocket.js` | `nodewebsocket-container` | Event | `app/Events/Chat/` |
| `_worker.js --queue=save-message` | `nodeworkersavemessage-container` | Job | `app/Jobs/` |
| `_worker.js --queue=sync-elastic` | `nodeworkersyncelastic-container` | Job | `app/Jobs/` |
| `_command.js` | `nodecommand-container` | Command | `app/Commands/` |
| `_mcp.js` | `nodemcp-container` | Tool | `app/Tools/` |

## Redes

| Container | edge-network | data-network | Porta publicada |
|---|---|---|---|
| nginx | ✅ | ❌ | 8080 |
| nodevitecompiler | ❌ | ❌ | — |
| nodeweb, nodewebsocket | ✅ (ponte) | ✅ (ponte) | — |
| nodemcp | ✅ | ✅ | 3002 (harness MCP) |
| nodeworker* | ❌ | ✅ | — |
| nodecommand | ❌ | ✅ | — |
| postgres, rabbitmq, elasticsearch, redis | ❌ | ✅ | — |
| prometheus | ❌ | ✅ | — |
| grafana | ✅ | ✅ | 3003 |
