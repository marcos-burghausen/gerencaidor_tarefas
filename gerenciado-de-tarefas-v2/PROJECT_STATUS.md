# Project Status — Task History Hub V2

Last updated: 2026-05-19

## Situação atual

Este repositório é a base oficial do produto.

- V1: congelada como referência funcional e documental.
- V2: repositório ativo de desenvolvimento.
- Documentação oficial: passa a morar na V2 em `docs/`.

## O que já existe na V2

### Backend

- FastAPI com `GET /health`
- CORS configurado para frontend local
- `app/config.py` com leitura de ambiente básica
- `app/database.py` com engine async SQLAlchemy
- model `User`
- utilitarios JWT
- dependency de autenticacao
- rota `POST /api/v1/auth/register`
- rota `POST /api/v1/auth/login`
- rota `GET /api/v1/auth/me`
- **CRUD completo de projetos**: listagem, criação, edição e exclusão
- Alembic configurado
- migrations:
  - `0001_initial`
  - `0002_add_user_fullname`
  - `0003_create_projects`

### Frontend

- React + TypeScript + Vite
- **Tailwind CSS 4** com design tokens do protótipo V1
- **Componentes UI base**: Button, TextField, Card, Modal (componentes compostos)
- React Router configurado
- React Query configurado
- Axios client base
- Zustand stores iniciais
- páginas:
  - landing page
  - login integrado
  - register integrado
  - dashboard protegido inicial
  - **projetos protegidos com CRUD completo (criar, editar, deletar)**

### Infra

- `docker-compose.yml` com `db`, `backend`, `frontend` e `docs`

### Recursos de design

- Skill `v2-ui-prototypes` documenta protótipos UI da V1
- Protótipos HTML completos em V1: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/`
- Design system: `prototipo_ui/tasks/DESIGN.md` com tokens, cores, tipografia
- Protótipos disponíveis: login, cadastro, dashboard, projetos, tasks, timeline, relatórios
- Cada protótipo tem `code.html` (HTML funcional) e `screen.png` (visual)
- Instrução: sempre consultar protótipos antes de criar páginas novas
- `backend/Dockerfile`
- Postgres para desenvolvimento local
- documentacao servida por container MkDocs
- backend configurado com `uvicorn --reload` no compose

## O que ainda falta

### Auth

- refresh token, se for necessario no fluxo futuro
- endurecimento de seguranca para producao

### Projects

- edicao de projetos
- exclusao de projetos
- componentes visuais mais completos para a area autenticada

### Domínio principal

- models `projects`, `tasks`, `time_entries`, `progress_entries`, `task_notes`, `work_hours`
- migrations correspondentes
- CRUD de projetos
- CRUD de tasks
- timer e time tracking
- work hours
- relatórios

### Qualidade

- testes backend
- testes frontend
- documentação de API
- documentação operacional atualizada a cada slice implementado

## Bloqueios observados

- houve conflito de portas locais com `8000` e `5432` durante a primeira subida; o fluxo com containers funciona, mas exige que essas portas estejam livres
- o desenvolvimento deve seguir via Docker Compose como caminho oficial; nao investir em fluxo fora de container por agora

## Decisão de documentação

Adotar a V2 como fonte única de documentação ativa.

Diretriz:

- setup, operação e desenvolvimento: documentar na V2
- regras de negócio e escopo legado: consultar V1 quando necessário e incorporar na V2 ao migrar
- ao implementar uma funcionalidade nova, atualizar documentação na mesma sessão

## Validação executada

Comandos validados com containers:

1. `docker compose up -d --build db backend frontend docs`
2. `docker exec gerenciador-tarefas-backend alembic upgrade head`
3. `curl http://localhost:8001/health`
4. `POST /api/v1/auth/register`
5. `POST /api/v1/auth/login`
6. `GET /api/v1/auth/me` com bearer token
7. `POST /api/v1/projects`
8. `GET /api/v1/projects`
9. build do frontend no container
10. disponibilidade HTTP em `http://localhost:5173` e `http://localhost:8000`

## Próximo slice recomendado

Expandir `projects` e iniciar `tasks`.

1. editar e excluir projetos
2. model e migration de `tasks`
3. CRUD backend de tasks
4. primeira tela protegida de tasks por projeto

## Regra para sessões futuras

Antes de codar:

1. ler este arquivo
2. ler `docs/development/status.md`
3. escolher o próximo slice pequeno e validável

Ao terminar:

1. atualizar este arquivo
2. atualizar docs impactadas
3. registrar comandos de validação executados
