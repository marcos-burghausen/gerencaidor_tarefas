# Task History Hub V2 Backend

Backend oficial da V2 em FastAPI + PostgreSQL.

## Stack

- FastAPI
- SQLAlchemy async
- Alembic
- PostgreSQL
- Passlib

## Subir com Docker

A partir da raiz do projeto:

```bash
docker compose up -d db backend
```

API:

- `http://localhost:8001`
- Swagger: `http://localhost:8001/docs`

## Migrations

```bash
docker compose run --rm backend alembic -c alembic.ini upgrade head
docker compose run --rm backend alembic -c alembic.ini current
```

## Desenvolvimento

O fluxo oficial da V2 e via containers. Nao usar execucao local fora de Docker como caminho padrao.

No compose de desenvolvimento, o backend roda com `uvicorn --reload`.

## Variáveis principais

- `DATABASE_URL`
- `SECRET_KEY`
- `ENV`

## Situação atual

Implementado:

- healthcheck
- configuração básica
- sessão async de banco
- registro de usuário
- login JWT
- usuário autenticado atual
- dependency de rota protegida
- CRUD inicial de projetos
- migrations iniciais de `users`

Pendente:

- expansao de projetos e dominio de tasks
