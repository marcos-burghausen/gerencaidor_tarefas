# Checklist Rápido - Migração V1 → V2

Use este arquivo para acompanhar progresso rapidamente.

## 📚 Fase 0: Planejamento ✅

- [x] Análise V1 vs V2
- [x] Stack tecnológico definido
- [x] Roadmap criado (16 semanas)
- [x] Documentação estruturada
- [x] Memória de projeto configurada
- [x] Features profissionais priorizadas

**Status:** ✅ **COMPLETO** | **Data:** 2026-05-15

---

## 🏗️ Fase 1: Fundação (Semanas 1-2)

**Status Geral:** 🎉 **DOCUMENTAÇÃO 100% COMPLETA** | **IMPLEMENTAÇÃO 0%**

### 📚 Guias Criados (20 de 20) - 100% COMPLETO! 🎉

✅ **Todos os guias completos (~35,000+ linhas):**

- [x] 00-OVERVIEW.md - Visão geral
- [x] 01-SETUP.md - Setup inicial (~2,500 linhas)
- [x] 02-DATABASE.md - PostgreSQL + SQLAlchemy (~3,500 linhas)
- [x] 03-BACKEND-CORE.md - FastAPI estrutura (~3,000 linhas)
- [x] 04-AUTH.md - JWT authentication (~3,000 linhas)
- [x] 05-API-PROJECTS.md - CRUD Projects (~2,800 linhas)
- [x] 06-API-TASKS.md - CRUD Tasks (~3,500 linhas)
- [x] 07-TIMER-SYSTEM.md - Timer + tracking (~3,200 linhas)
- [x] 08-WORK-HOURS.md - Work hours calculation (~3,000 linhas) 🆕
- [x] 09-WEBSOCKET.md - Real-time updates (~2,500 linhas) 🆕
- [x] 11-FRONTEND-SETUP.md - React + Vite (~2,800 linhas)
- [x] 12-COMPONENTS.md - Component library (~2,600 linhas) 🆕
- [x] 13-STATE-MANAGEMENT.md - State patterns (~1,800 linhas) 🆕
- [x] 14-FEATURES.md - Advanced features (~1,500 linhas) 🆕
- [x] 15-TESTING.md - pytest + Vitest (~2,500 linhas)
- [x] 16-DOCKER.md - Containerização (~2,200 linhas)
- [x] 17-CI-CD.md - GitHub Actions (~2,300 linhas) 🆕
- [x] 18-MONITORING.md - Prometheus + Grafana (~2,400 linhas) 🆕
- [x] 19-DEPLOYMENT.md - Production deploy (~2,800 linhas) 🆕
- [x] 20-FINAL.md - Checklist final (~2,000 linhas) 🆕
- [x] FEATURES_PROFISSIONAIS.md - Features priorizadas
- [x] PROMPT_DESIGN_FRONTEND.md - Design prompt

**🎊 Status: Toda documentação técnica completa! Pronto para implementação!**

### 💻 Semana 1: Setup (Implementação)

📖 **Seguir:** `docs/migration/01-SETUP.md`

- [ ] Criar diretório `/pioneira/docker/My/vikunja-v2/`
- [ ] Estrutura de pastas backend
- [ ] Estrutura de pastas frontend
- [ ] Git init + .gitignore
- [ ] Python venv + requirements.txt
- [ ] FastAPI app básico (main.py)
- [ ] Config com Pydantic (config.py)
- [ ] Database setup (database.py)
- [ ] Docker Compose
- [ ] PostgreSQL rodando
- [ ] Backend respondendo /health
- [ ] Swagger docs acessível (/docs)

**Status:** ⏳ **PENDENTE (Documentação 100% pronta)**

### 💻 Semana 2: Database (Implementação)

📖 **Seguir:** `docs/migration/02-DATABASE.md`

- [ ] Schema PostgreSQL design
- [ ] Alembic setup
- [ ] Migration inicial
- [ ] Models básicos (User, Project, Task)
- [ ] Relationships configuradas
- [ ] Indexes otimizados
- [ ] Seeds para desenvolvimento
- [ ] Documentar schema

**Status:** ⏳ **PENDENTE (Documentação 100% pronta)**

---

## 🔐 Fase 2: Autenticação (Semanas 3-4)

### Semana 3: JWT Auth

- [ ] User model completo
- [ ] Password hashing (passlib)
- [ ] JWT token generation (jose)
- [ ] Refresh token logic
- [ ] Login endpoint
- [ ] Register endpoint
- [ ] Logout endpoint
- [ ] Password reset
- [ ] Email verification (opcional)

**Status:** ⏳ **PENDENTE**

### Semana 4: Auth Testing + RBAC

- [ ] Auth tests (pytest)
- [ ] Permission decorators
- [ ] RBAC models (project_members)
- [ ] Role validation
- [ ] Auth middleware
- [ ] Protected endpoints
- [ ] Coverage >70%

**Status:** ⏳ **PENDENTE**

---

## 🏢 Fase 3: Backend Core (Semanas 5-6)

### Semana 5: CRUD Básico

- [ ] Projects CRUD
- [ ] Tasks CRUD
- [ ] Time entries CRUD
- [ ] Schemas Pydantic
- [ ] Validation layers
- [ ] Error handling
- [ ] Pagination
- [ ] Filtering

**Status:** ⏳ **PENDENTE**

### Semana 6: Business Logic

- [ ] Timer service (async)
- [ ] Overlap detection
- [ ] Work hours calculation
- [ ] Timezone handling (UTC-3)
- [ ] History tracking
- [ ] Services layer
- [ ] Tests >80%

**Status:** ⏳ **PENDENTE**

---

## ⚛️ Fase 4: Frontend (Semanas 7-9)

### Semana 7: React Setup

- [ ] Vite project init
- [ ] TypeScript config
- [ ] Tailwind CSS setup
- [ ] Router (React Router)
- [ ] API client (axios)
- [ ] Auth context
- [ ] Protected routes
- [ ] Layout components

**Status:** ⏳ **PENDENTE**

### Semana 8: Core Components

- [ ] Login/Register forms
- [ ] Dashboard layout
- [ ] TaskCard component
- [ ] TaskForm component
- [ ] TaskList component
- [ ] FilterPanel component
- [ ] Timer widget
- [ ] Modal system

**Status:** ⏳ **PENDENTE**

### Semana 9: State Management

- [ ] React Query setup
- [ ] Zustand stores (auth, tasks, ui)
- [ ] Custom hooks (useTasks, useTimer, useAuth)
- [ ] Optimistic updates
- [ ] Error handling
- [ ] Loading states
- [ ] Cache invalidation

**Status:** ⏳ **PENDENTE**

---

## 🚀 Fase 5: Features Avançadas (Semanas 10-12)

### Semana 10: WebSocket

- [ ] FastAPI WebSocket endpoint
- [ ] React WebSocket hook
- [ ] Real-time timer updates
- [ ] Online users indicator
- [ ] Reconnection logic
- [ ] Message queuing
- [ ] Tests

**Status:** ⏳ **PENDENTE**

### Semana 11: Notificações

- [ ] Notification model
- [ ] In-app notifications
- [ ] Email notifications (FastAPI-Mail)
- [ ] Notification center UI
- [ ] Badge counter
- [ ] Mark as read
- [ ] Notification settings

**Status:** ⏳ **PENDENTE**

### Semana 12: Export/Import

- [ ] Export CSV
- [ ] Export JSON
- [ ] Export Excel (openpyxl)
- [ ] Import CSV
- [ ] Import validation
- [ ] Backup/restore
- [ ] Tests

**Status:** ⏳ **PENDENTE**

---

## 🧪 Fase 6: Testing & Quality (Semana 13)

### Backend Tests

- [ ] Unit tests (models, services)
- [ ] Integration tests (endpoints)
- [ ] E2E tests (fluxos)
- [ ] Coverage >80%
- [ ] Performance tests
- [ ] Load tests (Locust)

### Frontend Tests

- [ ] Component tests (Vitest)
- [ ] Hook tests
- [ ] Integration tests
- [ ] E2E tests (Playwright)
- [ ] Coverage >70%
- [ ] Accessibility tests

**Status:** ⏳ **PENDENTE**

---

## 🐳 Fase 7: DevOps (Semana 14)

### Docker

- [ ] Multi-stage Dockerfile (backend)
- [ ] Multi-stage Dockerfile (frontend)
- [ ] Docker Compose production
- [ ] Nginx reverse proxy
- [ ] SSL certificates (Let's Encrypt)
- [ ] Health checks
- [ ] Resource limits

### CI/CD

- [ ] GitHub Actions workflow
- [ ] Lint + Format
- [ ] Type checking
- [ ] Tests
- [ ] Coverage report
- [ ] Build images
- [ ] Security scan (Trivy)
- [ ] Deploy staging
- [ ] Deploy production

**Status:** ⏳ **PENDENTE**

---

## 📊 Fase 8: Monitoring (Semana 15)

- [ ] Prometheus metrics
- [ ] Grafana dashboards
- [ ] Sentry error tracking
- [ ] Structured logging
- [ ] Log aggregation (Loki)
- [ ] Alerts (AlertManager)
- [ ] Backup automation
- [ ] Health monitoring

**Status:** ⏳ **PENDENTE**

---

## 🎨 Fase 9: Polish (Semana 16)

- [ ] PWA setup
- [ ] Offline support
- [ ] i18n (PT + EN)
- [ ] Dark/light themes
- [ ] Onboarding tour
- [ ] Performance optimization
- [ ] Security audit
- [ ] Documentation final
- [ ] README completo
- [ ] CHANGELOG

**Status:** ⏳ **PENDENTE**

---

## 📈 Métricas de Progresso

```
Fases completas: 1/10 (10%)
Tarefas completas: 6/150+ (4%)

Tempo decorrido: 0 semanas
Tempo estimado: 16 semanas
```

## 🎯 Próxima Tarefa

**Agora:** Criar diretório vikunja-v2 e seguir guia 01-SETUP.md

## 📝 Anotações Rápidas

```
Última sessão: 2026-05-15
Próxima sessão: ___________
Bloqueadores: Nenhum
Dúvidas: Nenhuma
```

---

## 🔄 Como Usar Este Checklist

### Ao Começar Sessão:

1. Abra este arquivo
2. Veja última tarefa marcada [x]
3. Continue da próxima [ ]

### Durante Trabalho:

1. Marque [x] tarefas concluídas
2. Commit frequentemente
3. Atualize PROJECT_STATUS.md também

### Ao Terminar Sessão:

1. Salve checklist
2. Commit mudanças
3. Anote em "Próxima sessão"

### Para IAs:

1. Sempre leia este arquivo primeiro
2. Veja contexto em PROJECT_STATUS.md
3. Continue de onde parou
4. Marque tarefas completas
5. Atualize ambos arquivos

---

**Última atualização:** 2026-05-15
**Próxima revisão:** Após cada fase completa
