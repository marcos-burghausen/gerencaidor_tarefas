# Migração V1 → V2: Visão Geral

## 🎯 Objetivo

Migrar Task History Hub de MVP para sistema enterprise profissional mantendo todas as funcionalidades existentes.

## 📊 Comparação V1 vs V2

| Aspecto           | V1 (Atual)        | V2 (Nova)               |
| ----------------- | ----------------- | ----------------------- |
| **Backend**       | Node.js + Express | FastAPI + Python        |
| **Database**      | SQLite            | PostgreSQL 15+          |
| **Frontend**      | Vanilla JS        | React + TypeScript      |
| **Auth**          | ❌ Nenhuma        | ✅ JWT multi-user       |
| **Real-time**     | ❌ Polling        | ✅ WebSocket            |
| **Testes**        | ❌ Nenhum         | ✅ pytest + Vitest      |
| **CI/CD**         | ❌ Manual         | ✅ GitLab CI/CD         |
| **Monitoramento** | ❌ Logs básicos   | ✅ Prometheus + Grafana |
| **Deploy**        | Docker Compose    | Docker + K8s ready      |
| **Docs**          | ✅ MkDocs         | ✅ MkDocs + Swagger     |

## 🗺️ Estrutura de Diretórios Final

```
/pioneira/docker/My/
│
├── vikunja/                          # V1 - MANTER
│   ├── server.js
│   ├── db.js
│   ├── public/
│   ├── data/task-history.db
│   └── docs/
│
└── vikunja-v2/                       # V2 - NOVO
    │
    ├── backend/                      # FastAPI
    │   ├── app/
    │   │   ├── __init__.py
    │   │   ├── main.py
    │   │   ├── config.py
    │   │   ├── database.py
    │   │   │
    │   │   ├── models/               # SQLAlchemy ORM
    │   │   │   ├── __init__.py
    │   │   │   ├── user.py
    │   │   │   ├── project.py
    │   │   │   ├── task.py
    │   │   │   ├── time_entry.py
    │   │   │   └── reference.py
    │   │   │
    │   │   ├── schemas/              # Pydantic
    │   │   │   ├── __init__.py
    │   │   │   ├── user.py
    │   │   │   ├── project.py
    │   │   │   ├── task.py
    │   │   │   └── auth.py
    │   │   │
    │   │   ├── api/
    │   │   │   ├── __init__.py
    │   │   │   ├── deps.py           # Dependencies
    │   │   │   └── v1/
    │   │   │       ├── __init__.py
    │   │   │       ├── auth.py
    │   │   │       ├── users.py
    │   │   │       ├── projects.py
    │   │   │       ├── tasks.py
    │   │   │       ├── timer.py
    │   │   │       ├── time_entries.py
    │   │   │       ├── work_hours.py
    │   │   │       ├── references.py
    │   │   │       └── reports.py
    │   │   │
    │   │   ├── services/             # Business logic
    │   │   │   ├── __init__.py
    │   │   │   ├── auth_service.py
    │   │   │   ├── task_service.py
    │   │   │   ├── timer_service.py
    │   │   │   ├── time_service.py
    │   │   │   └── report_service.py
    │   │   │
    │   │   ├── utils/
    │   │   │   ├── __init__.py
    │   │   │   ├── timezone.py
    │   │   │   ├── security.py
    │   │   │   └── validators.py
    │   │   │
    │   │   └── websockets/
    │   │       ├── __init__.py
    │   │       └── timer_ws.py
    │   │
    │   ├── tests/                    # Testes
    │   │   ├── __init__.py
    │   │   ├── conftest.py
    │   │   ├── test_auth.py
    │   │   ├── test_tasks.py
    │   │   ├── test_timer.py
    │   │   └── test_reports.py
    │   │
    │   ├── alembic/                  # Migrations
    │   │   ├── versions/
    │   │   ├── env.py
    │   │   └── alembic.ini
    │   │
    │   ├── requirements/
    │   │   ├── base.txt
    │   │   ├── dev.txt
    │   │   └── prod.txt
    │   │
    │   ├── Dockerfile
    │   ├── .env.example
    │   └── pyproject.toml
    │
    ├── frontend/                     # React
    │   ├── public/
    │   │   └── index.html
    │   │
    │   ├── src/
    │   │   ├── App.tsx
    │   │   ├── main.tsx
    │   │   ├── vite-env.d.ts
    │   │   │
    │   │   ├── components/           # React components
    │   │   │   ├── common/
    │   │   │   │   ├── Button.tsx
    │   │   │   │   ├── Input.tsx
    │   │   │   │   └── Modal.tsx
    │   │   │   │
    │   │   │   ├── auth/
    │   │   │   │   ├── LoginForm.tsx
    │   │   │   │   └── RegisterForm.tsx
    │   │   │   │
    │   │   │   ├── tasks/
    │   │   │   │   ├── TaskCard.tsx
    │   │   │   │   ├── TaskForm.tsx
    │   │   │   │   ├── TaskList.tsx
    │   │   │   │   └── TaskFilters.tsx
    │   │   │   │
    │   │   │   ├── timer/
    │   │   │   │   ├── TimerWidget.tsx
    │   │   │   │   └── TimerHistory.tsx
    │   │   │   │
    │   │   │   └── charts/
    │   │   │       ├── WorkHoursChart.tsx
    │   │   │       └── ProductivityChart.tsx
    │   │   │
    │   │   ├── hooks/                # Custom hooks
    │   │   │   ├── useAuth.ts
    │   │   │   ├── useTasks.ts
    │   │   │   ├── useTimer.ts
    │   │   │   └── useWebSocket.ts
    │   │   │
    │   │   ├── services/             # API client
    │   │   │   ├── api.ts
    │   │   │   ├── auth.ts
    │   │   │   ├── tasks.ts
    │   │   │   └── timer.ts
    │   │   │
    │   │   ├── stores/               # Zustand
    │   │   │   ├── authStore.ts
    │   │   │   ├── taskStore.ts
    │   │   │   └── uiStore.ts
    │   │   │
    │   │   ├── types/                # TypeScript types
    │   │   │   ├── auth.ts
    │   │   │   ├── task.ts
    │   │   │   └── api.ts
    │   │   │
    │   │   └── utils/
    │   │       ├── formatters.ts
    │   │       └── validators.ts
    │   │
    │   ├── tests/
    │   │   └── components/
    │   │
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── vite.config.ts
    │   ├── tailwind.config.js
    │   └── Dockerfile
    │
    ├── infrastructure/               # DevOps
    │   ├── docker/
    │   │   ├── docker-compose.yml
    │   │   ├── docker-compose.dev.yml
    │   │   └── docker-compose.prod.yml
    │   │
    │   ├── kubernetes/               # K8s manifests
    │   │   ├── namespace.yaml
    │   │   ├── backend-deployment.yaml
    │   │   ├── frontend-deployment.yaml
    │   │   ├── postgres-statefulset.yaml
    │   │   ├── redis-deployment.yaml
    │   │   ├── ingress.yaml
    │   │   └── secrets.yaml
    │   │
    │   ├── nginx/
    │   │   └── nginx.conf
    │   │
    │   ├── monitoring/
    │   │   ├── prometheus.yml
    │   │   └── grafana-dashboards/
    │   │
    │   └── scripts/
    │       ├── backup-db.sh
    │       ├── restore-db.sh
    │       └── migrate.sh
    │
    ├── docs/                         # Documentação
    │   ├── migration/                # Guias de migração
    │   ├── api/                      # API reference
    │   ├── deployment/               # Deploy guides
    │   └── development/              # Dev guides
    │
    ├── .gitlab/
    │   └── ci/
    │       ├── backend-ci.yml
    │       ├── frontend-ci.yml
    │       └── deploy.yml
    ├── .gitlab-ci.yml
    │
    ├── .gitignore
    ├── README.md
    └── LICENSE
```

## 📋 Pré-requisitos

### Desenvolvimento

- Python 3.11+
- Node.js 18+
- Docker 24+
- Docker Compose 2.20+
- PostgreSQL 15+ (ou via Docker)
- Redis (opcional, via Docker)
- Git

### Conhecimento

- Python intermediário
- FastAPI básico (aprenderá durante)
- React básico
- TypeScript básico
- SQL intermediário
- Docker básico
- Git/GitHub

## 🎓 Guias de Migração (Ordem de Leitura)

1. **[00-OVERVIEW.md](00-OVERVIEW.md)** ← Você está aqui
2. **[01-SETUP.md](01-SETUP.md)** - Setup inicial do projeto V2
3. **[02-DATABASE.md](02-DATABASE.md)** - PostgreSQL schema e migrations
4. **[03-BACKEND-CORE.md](03-BACKEND-CORE.md)** - FastAPI estrutura básica
5. **[04-AUTH.md](04-AUTH.md)** - Sistema de autenticação
6. **[04-AUTH.md](04-AUTH.md)** - Sistema de autenticação JWT
7. **[05-API-PROJECTS.md](05-API-PROJECTS.md)** - CRUD de projetos
8. **[06-API-TASKS.md](06-API-TASKS.md)** - CRUD de tasks
9. **[07-TIMER-SYSTEM.md](07-TIMER-SYSTEM.md)** - Timer e time entries
10. **[08-WORK-HOURS.md](08-WORK-HOURS.md)** - Cálculo de horas trabalhadas
11. **[09-WEBSOCKET.md](09-WEBSOCKET.md)** - Real-time updates
12. **[11-FRONTEND-SETUP.md](11-FRONTEND-SETUP.md)** - React + TypeScript setup
13. **[12-COMPONENTS.md](12-COMPONENTS.md)** - Component library
14. **[13-STATE-MANAGEMENT.md](13-STATE-MANAGEMENT.md)** - React Query + Zustand
15. **[14-FEATURES.md](14-FEATURES.md)** - Features avançadas
16. **[15-TESTING.md](15-TESTING.md)** - Testes backend e frontend
17. **[16-DOCKER.md](16-DOCKER.md)** - Containerização
18. **[17-CI-CD.md](17-CI-CD.md)** - GitHub Actions pipeline
19. **[18-MONITORING.md](18-MONITORING.md)** - Prometheus + Grafana
20. **[19-DEPLOYMENT.md](19-DEPLOYMENT.md)** - Deploy em produção
21. **[20-FINAL.md](20-FINAL.md)** - Checklist final e próximos passos

## ⚠️ Princípios Importantes

### 1. **Nunca Delete V1**

V1 deve continuar funcionando durante toda a migração. É seu fallback.

### 2. **Desenvolva Incrementalmente**

Não tente fazer tudo de uma vez. Siga a ordem dos guias.

### 3. **Teste Constantemente**

A cada feature implementada, escreva testes imediatamente.

### 4. **Documente Decisões**

Use este diretório `docs/migration/` para registrar problemas e soluções.

### 5. **Git desde o Início**

Faça commits pequenos e frequentes com mensagens descritivas.

### 6. **Use Branches**

- `main` - produção
- `develop` - desenvolvimento
- `feature/*` - features específicas

## 🔄 Fluxo de Trabalho Sugerido

```bash
# 1. Criar branch para feature
git checkout -b feature/auth-system

# 2. Implementar seguindo guia
# (ver docs/migration/04-AUTH.md)

# 3. Escrever testes
pytest tests/test_auth.py

# 4. Verificar cobertura
pytest --cov=app tests/

# 5. Commit e push
git add .
git commit -m "feat(auth): implement JWT authentication"
git push origin feature/auth-system

# 6. Merge quando estável
git checkout develop
git merge feature/auth-system
```

## 📊 Progresso Estimado

| Fase               | Tempo              | Complexidade   |
| ------------------ | ------------------ | -------------- |
| Setup inicial      | 2 dias             | Baixa          |
| Database design    | 2 dias             | Média          |
| Backend core       | 5 dias             | Média          |
| Auth system        | 3 dias             | Média          |
| Business logic     | 7 dias             | Alta           |
| Timer system       | 4 dias             | Alta           |
| WebSocket          | 3 dias             | Média          |
| Frontend setup     | 2 dias             | Baixa          |
| Components         | 10 dias            | Média          |
| Features avançadas | 10 dias            | Alta           |
| Testes             | 7 dias             | Média          |
| DevOps             | 7 dias             | Alta           |
| **Total**          | **~62 dias úteis** | **~3-4 meses** |

## 🎯 Próximo Passo

Comece lendo **[01-SETUP.md](01-SETUP.md)** para criar a estrutura inicial do projeto V2.

## 💡 Dicas

- Dedique pelo menos 2-3 horas por dia
- Não pule etapas, mesmo que pareçam simples
- Use ChatGPT/Copilot para dúvidas específicas
- Pesquise exemplos de FastAPI + SQLAlchemy
- Entre em comunidades (Discord FastAPI, Reddit)
- Mantenha um diário de desenvolvimento

## 📞 Suporte

Se encontrar dificuldades:

1. Releia o guia específico
2. Verifique documentação oficial (FastAPI, React)
3. Procure no Stack Overflow
4. Pergunte para IAs (contexto completo)
5. Documente a solução encontrada

Boa sorte! 🚀
