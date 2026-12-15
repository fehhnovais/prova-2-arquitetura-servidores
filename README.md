# Prova 2 · Arquitetura de Servidores · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Emilly Santos | 4023575 | https://github.com/leonidas-alt | Estrutura do projeto (entrypoints, fábricas e loaders), API, Models e migrations, WebSocket e workers, views React, Docker Compose |
| 2 | Fernanda Novais | 4025109 | https://github.com/fehhnovais | Revisão contra o enunciado: `chat:join` conferindo a relação N×N, cache-aside e métricas de cache em usuários/médicos/especialidades, `/metrics` fechado ao navegador, segredos no `.env`, MCP por HTTP, painel do Grafana, `tsc --noEmit` sem erros, diagramas e README |

## Tema

Sistema de clínica médica. Entidades: **Usuário**, **Médico**, **Especialidade**. Relação N×N: Médico ↔ Especialidade. Imagem: campo `picture` das entidades `users` e `doctors`.

## Como rodar (do zero)

```sh
git clone https://github.com/fehhnovais/prova-2-arquitetura-servidores.git
cd prova-2-arquitetura-servidores
cp .env.example .env
docker compose up -d --build
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

Variáveis do `.env` que **precisam ser preenchidas**: nenhuma — os valores padrão do `.env.example` já sobem tudo. Troque `JWT_SECRET` se quiser maior segurança.

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 |
| Grafana | http://localhost:3003 (usuário `admin`, senha definida em `GRAFANA_ADMIN_PASSWORD` do `.env`) |
| Painel do RabbitMQ | não publicado (porta 15672 comentada no compose por segurança) |
| Servidor MCP | http://localhost:3002/mcp |

## Usuário de teste

E-mail: `admin@clinica.com` · Senha: `senha123`

## Como provar cada servidor

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Redes (fronteira e dados) | `docker network inspect prova-2-arquitetura-servidores_edge-network` e `docker network inspect prova-2-arquitetura-servidores_data-network` | lista de containers de cada rede |
| Banco escondido | `nc -zv localhost 5432` | recusa |
| Elasticsearch escondido | `nc -zv localhost 9200` | recusa |
| Redis escondido | `nc -zv localhost 6379` | recusa |
| Nginx isolado do banco | `docker compose exec nginx-container nc -zv postgres-container 5432` | falha (nginx não está na data-network) |
| nodeweb alcança o banco | `docker compose exec nodeweb-container nc -zv postgres-container 5432` | conecta |
| Volume de estáticos | `docker compose down -v && docker compose up -d --build` | o site volta sozinho em ~30s |
| Fila e worker | `docker compose logs nodeworkersavemessage-container` e `docker compose logs nodeworkersyncelastic-container` | jobs sendo processados |
| WebSocket | abrir http://localhost:8080/chat.html em duas abas logadas na mesma sala | mensagens e "digitando…" aparecem nas duas abas |
| Elasticsearch | busca na tela ou `curl` com cookie na rota de busca | resultados retornados |
| Cache Redis | `curl -si -b "auth_token=<jwt>" http://localhost:8080/api/doctors` duas vezes | `X-Cache: MISS` na primeira, `X-Cache: HIT` na segunda |
| MCP | `curl -s http://localhost:3002/mcp -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'` | as 3 tools: `buscar_medico`, `listar_especialidades`, `ultimas_mensagens_da_sala` |
| Observabilidade | abrir http://localhost:3003 e acessar o painel | gráficos com tráfego (cache hits/misses, RPS por rota) |

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## O que não ficou pronto

Nada.
