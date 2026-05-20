# Instalacao do zero

Este guia descreve a forma recomendada para preparar a V2 em uma maquina nova.

## Pre-requisitos

- Docker 24+
- Docker Compose 2+

Desenvolvimento oficial:

- somente com containers

## 1. Clonar o repositorio

```bash
git clone <repositorio-v2>
cd gerenciado-de-tarefas-v2
```

## 2. Conferir arquivos principais

Voce deve ter pelo menos:

- `docker-compose.yml`
- `backend/`
- `frontend/`
- `PROJECT_STATUS.md`
- `mkdocs.yml`

## 3. Subir banco, aplicacao e documentacao com Docker

```bash
docker compose up -d --build
```

## 4. Aplicar migrations

```bash
docker compose run --rm backend alembic -c alembic.ini upgrade head
```

## 5. Verificar endpoints

```bash
curl http://localhost:8001/health
```

Resposta esperada:

```json
{ "status": "ok" }
```

## 6. Acessos esperados

- frontend: `http://localhost:5173`
- backend: `http://localhost:8001`
- swagger: `http://localhost:8001/docs`
- docs: `http://localhost:8000`

## 7. Teste rapido de disponibilidade

```bash
curl http://localhost:8001/health
```

## Observacoes atuais

- o fluxo oficial nao usa execucao local fora de container
- se houver conflito de portas, libere `8000`, `8001`, `5173` e `5432` antes de subir o compose
- a documentacao tambem roda em container, entao nao e necessario instalar MkDocs localmente para desenvolver a aplicacao
- o backend de desenvolvimento roda com `uvicorn --reload` dentro do container, entao alteracoes em `backend/` passam a ser refletidas sem rebuild manual
