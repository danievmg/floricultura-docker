# FloraGestão — Sistema de Floricultura com Docker Compose

Aplicação web full-stack para catálogo botânico e controle de estoque de floricultura, orquestrada em três contêineres interconectados via Docker Compose.

## Funcionalidades
- **Dashboard de Indicadores (KPIs):** Total de espécies cadastradas, unidades físicas em estoque, valor patrimonial total e alertas automáticos de estoque baixo ($\le 5$ unidades).
- **Catálogo & Filtros Dinâmicos:** Busca em tempo real por nome/descrição e filtragem por categoria botânica via `LEFT JOIN` relacional.
- **Gestão de Produtos & Estoque:** Cadastro de novos itens, exclusão e movimentação atômica de estoque (`+1` / `-1`) com validação no banco de dados para impedir saldo negativo.

## Arquitetura de Serviços e Portas

| Serviço | Tecnologia | Contêiner | Porta Host : Contêiner |
| :--- | :--- | :--- | :--- |
| **Frontend** | Nginx + HTML5/CSS3/JS | `floricultura_frontend` | `http://localhost:3000` (`3000:80`) |
| **Backend (API)** | Node.js 20 + Express | `floricultura_backend` | `http://localhost:3001` (`3001:3001`) |
| **Banco de Dados** | PostgreSQL 16 Alpine | `floricultura_db` | `localhost:5432` (`5432:5432`) |

* **Rede Interna:** `floricultura_net` (bridge)
* **Persistência:** Volume nomeado `floricultura_pgdata` + inicialização automática via `./db/init.sql`

## Como Executar

Na raiz do repositório, execute:

```bash
docker compose up --build
