# Task History Hub V2

Repositório oficial da versão 2 do Task History Hub.

A V1 em `../gerenciador_de_tarefas` permanece como referência funcional e histórica, mas não deve mais receber desenvolvimento. Toda evolução passa a acontecer aqui.

## Objetivo

Transformar o MVP original em uma aplicação moderna com:

- backend FastAPI + PostgreSQL
- frontend React + TypeScript
- autenticação JWT multiusuário
- base de documentação viva com MkDocs
- processo de desenvolvimento reproduzível do zero

## Estado atual

O projeto já possui:

- backend FastAPI inicial com `healthcheck`
- configuração de banco assíncrona com SQLAlchemy
- migrations Alembic iniciais para `users`
- endpoints de autenticação `register`, `login` e `me`
- slice inicial de `projects` com listagem e criação
- frontend React com landing page, cadastro, login e dashboard protegido inicial
- Docker Compose para banco, backend, frontend e documentação em desenvolvimento

Ainda faltam as partes centrais do produto:

- expansão de `projects` e construção de `tasks`, `time_entries` e `work_hours`
- integração do domínio principal entre frontend e backend
- testes automatizados

## Documentação

A documentação oficial da V2 agora fica neste repositório.

Para subir a documentação no fluxo oficial:

```bash
docker compose up -d docs
```

Pontos principais:

- `docs/getting-started/`: setup do zero e primeira execução
- `docs/development/`: status atual, roadmap e padrões de desenvolvimento
- `docs/features/`: visão funcional da aplicação
- `docs/reference/`: relação da V1 com a V2 e referências operacionais

## Subir a aplicação

### Opção recomendada: Docker Compose

```bash
docker compose up -d --build
```

Serviços esperados:

- docs MkDocs: `http://localhost:8000`
- frontend: `http://localhost:5173`
- backend: `http://localhost:8001`
- docs FastAPI: `http://localhost:8001/docs`
- postgres: `localhost:5432`

### Aplicar migrations

```bash
docker compose run --rm backend alembic -c alembic.ini upgrade head
```

## Estrutura principal

- `backend/`: API FastAPI e migrations
- `frontend/`: aplicação React
- `docs/`: documentação MkDocs da V2
- `PROJECT_STATUS.md`: estado atual do projeto e próximos passos
- `.github/`: padrões para agentes e futuras sessões de IA

## Fluxo de desenvolvimento

1. Ler `PROJECT_STATUS.md`
2. Ler `docs/development/status.md`
3. Escolher o próximo slice vertical pequeno
4. Se for criar página nova: consultar protótipos UI da V1 em `../gerenciador_de_tarefas/docs/migration/prototipo_ui/`
5. Implementar
6. Validar com comando executável
7. Atualizar a documentação do que mudou

Observacao: o backend de desenvolvimento roda em container com `--reload`, entao o fluxo diario nao depende de execucao fora de Docker.

## Recursos de design

A V1 possui protótipos UI completos que devem ser usados como base:

- Localização: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/`
- Design tokens: `prototipo_ui/tasks/DESIGN.md`
- Skill para IAs: `.github/skills/v2-ui-prototypes/SKILL.md`

## Referência da V1

A V1 não será mais alterada. Ela serve como fonte de verdade para:

- escopo funcional já entregue
- comportamento esperado das funcionalidades
- documentação histórica para migração de regras de negócio

## Próximo foco recomendado

Migrar o primeiro módulo de domínio na V2:

1. `projects`
2. CRUD backend
3. tela protegida inicial
4. validação ponta a ponta via containers
