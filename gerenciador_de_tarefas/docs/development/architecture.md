# Arquitetura do Sistema

Visão técnica da arquitetura do Task History Hub.

## 🏛️ Visão Geral

```
┌──────────────────────────────────────┐
│           Navegador (Cliente)              │
│   HTML + CSS + JavaScript (Vanilla)       │
└──────────────┬───────────────────────┘
               │ HTTP/REST
┌──────────────┴───────────────────────┐
│          Express.js Server               │
│     (Node.js 22 + Express 4.x)           │
│      porta 3000                          │
└──────────────┬───────────────────────┘
               │ SQL
┌──────────────┴───────────────────────┐
│         SQLite Database                 │
│      (better-sqlite3)                   │
│   data/task-history.db                  │
└──────────────────────────────────────┘
```

## 📦 Stack Tecnológico

### Backend

| Tecnologia         | Versão    | Propósito          |
| ------------------ | --------- | ------------------ |
| **Node.js**        | 22-alpine | Runtime JavaScript |
| **Express.js**     | 4.x       | Framework web      |
| **better-sqlite3** | Latest    | Driver SQLite      |

### Frontend

| Tecnologia             | Versão | Propósito           |
| ---------------------- | ------ | ------------------- |
| **Vanilla JavaScript** | ES6+   | Lógica da interface |
| **HTML5**              | -      | Estrutura           |
| **CSS3**               | -      | Estilização         |
| **Quill.js**           | 1.3.7  | Editor rico         |
| **Highlight.js**       | 11.x   | Syntax highlighting |
| **flatpickr**          | 4.x    | Date/time picker    |

### DevOps

| Tecnologia         | Propósito       |
| ------------------ | --------------- |
| **Docker**         | Containerização |
| **Docker Compose** | Orquestração    |

## 📱 Camadas da Aplicação

### 1. Presentation Layer (Frontend)

**Arquivos:**

- `public/index.html` - Estrutura HTML
- `public/styles.css` - Estilização completa
- `public/app.js` - Lógica da UI

**Responsabilidades:**

- Renderizar interface
- Gerenciar estado local
- Fazer requisições HTTP
- Manipular eventos do usuário
- Atualizar DOM

**Padrões:**

- State management manual
- Event-driven architecture
- Component-like functions

### 2. API Layer (Backend)

**Arquivo:**

- `server.js` - Rotas Express

**Responsabilidades:**

- Definir endpoints REST
- Validar requests
- Chamar business logic
- Retornar responses JSON
- Servir arquivos estáticos

**Padrões:**

- RESTful API design
- Middleware chain
- Error handling

### 3. Business Logic Layer

**Arquivo:**

- `db.js` - Lógica de negócio

**Responsabilidades:**

- Operações CRUD
- Cálculos complexos
- Validações de negócio
- Transações
- Histórico automático

**Padrões:**

- Transaction management
- Data validation
- Business rules enforcement

### 4. Data Layer

**Banco de dados:**

- `data/task-history.db` - SQLite

**Responsabilidades:**

- Persistência de dados
- Integridade referencial
- Índices e performance
- WAL mode para concorrência

## 🔄 Fluxo de Dados

### Criação de Task

```
1. Usuário preenche formulário
   ↓
2. app.js captura submit
   ↓
3. Valida dados no frontend
   ↓
4. POST /api/tasks
   ↓
5. server.js recebe request
   ↓
6. Valida payload
   ↓
7. db.createTask(data)
   ↓
8. BEGIN TRANSACTION
   ↓
9. INSERT INTO tasks
   ↓
10. INSERT INTO task_history (auto)
   ↓
11. COMMIT
   ↓
12. Retorna task criada
   ↓
13. app.js recebe response
   ↓
14. Atualiza estado local
   ↓
15. Re-renderiza UI
```

### Timer de Task

```
1. Usuário clica "Iniciar timer"
   ↓
2. POST /api/tasks/:id/timer/start
   ↓
3. Verifica se já tem timer ativo
   ↓
4. INSERT INTO time_entries (startTime)
   ↓
5. Retorna entry criada
   ↓
6. app.js armazena timer ativo
   ↓
7. Inicia contador visual
   ↓
[usuário trabalha]
   ↓
8. Usuário clica "Parar timer"
   ↓
9. POST /api/tasks/:id/timer/stop
   ↓
10. UPDATE time_entries SET endTime
   ↓
11. Calcula duração
   ↓
12. INSERT INTO task_history
   ↓
13. Recarrega work hours
   ↓
14. Atualiza UI
```

## 📋 Gerenciamento de Estado

### Frontend State (app.js)

```javascript
const state = {
  currentView: "tasks", // 'tasks' | 'references'
  tasks: [], // Array de tasks
  projects: [], // Array de projetos
  filters: {
    search: "",
    status: [],
    priority: [],
    projectId: [],
  },
  expandedTasks: new Set(), // IDs das tasks expandidas
  activeTimer: null, // Timer ativo atual
  workHoursExpanded: false, // Estado da seção de horas
  workHoursDate: new Date(), // Data visualizada
};
```

### Mudanças de Estado

```javascript
// Atualizar estado
state.filters.search = "endpoint";

// Disparar re-render
renderAll();

// renderAll() chama:
// - renderTasks()
// - renderDashboard()
// - renderHistory()
```

## 🔒 Transações

### Exemplo: Atualizar Task

```javascript
function updateTask(id, changes) {
  const updateTask = db.prepare(`
    UPDATE tasks 
    SET title = ?, status = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const insertHistory = db.prepare(`
    INSERT INTO task_history (task_id, action, details)
    VALUES (?, ?, ?)
  `);

  const transaction = db.transaction((id, changes) => {
    // 1. Update task
    updateTask.run(changes.title, changes.status, changes.priority, id);

    // 2. Record history
    if (changes.status) {
      insertHistory.run(
        id,
        "status_changed",
        `Status mudou para ${changes.status}`,
      );
    }
    if (changes.priority) {
      insertHistory.run(
        id,
        "priority_changed",
        `Prioridade mudou para ${changes.priority}`,
      );
    }
  });

  transaction(id, changes);
}
```

## 🌐 Timezone Handling

### Problema

Container roda em UTC, mas queremos UTC-3 (Brasília).

### Solução

```javascript
// db.js
function calculateWorkHoursFromTasks(date) {
  const timezoneOffset = -3; // UTC-3

  // Busca time entries do dia
  const entries = getTimeEntriesForDate(date);

  // Para cada entry
  entries.forEach((entry) => {
    const start = new Date(entry.startTime);
    const end = new Date(entry.endTime);

    // Ajusta para timezone local
    let currentHour = start.getUTCHours() + timezoneOffset;

    // Preenche hourlyMinutes[currentHour]
  });
}
```

## 📊 Performance

### Otimizações Aplicadas

1. **SQLite WAL Mode**

   ```javascript
   db.pragma("journal_mode = WAL");
   // Permite leituras concorrentes
   ```

2. **Prepared Statements**

   ```javascript
   const stmt = db.prepare("SELECT * FROM tasks WHERE id = ?");
   stmt.get(id); // Mais rápido que query dinâmica
   ```

3. **Índices**

   ```sql
   CREATE INDEX idx_tasks_project ON tasks(project_id);
   CREATE INDEX idx_time_entries_task ON time_entries(task_id);
   ```

4. **Debounce de Busca**
   ```javascript
   // Aguarda 300ms após última tecla
   let searchTimeout;
   searchInput.addEventListener("input", (e) => {
     clearTimeout(searchTimeout);
     searchTimeout = setTimeout(() => {
       state.filters.search = e.target.value;
       renderAll();
     }, 300);
   });
   ```

## 🔌 Arquivos do Projeto

```
vikunja/
├── Dockerfile              # Imagem Node.js Alpine
├── docker-compose.yml     # Orquestração
├── package.json           # Dependências Node
├── server.js              # API Express
├── db.js                  # Business logic + Database
├── data/                  # Volume montado
│   └── task-history.db    # SQLite
├── public/                # Arquivos estáticos
│   ├── index.html         # UI estrutura
│   ├── styles.css         # Tema dark
│   └── app.js             # Frontend logic (~2200 linhas)
├── docs/                  # Documentação MkDocs
│   ├── index.md
│   ├── getting-started/
│   ├── features/
│   ├── api/
│   └── development/
└── mkdocs.yml             # Config MkDocs
```

## 🔗 Padrões de Design

### Repository Pattern (implicitamente)

```javascript
// db.js atua como repository
function getAllTasks() {
  /* ... */
}
function getTaskById(id) {
  /* ... */
}
function createTask(data) {
  /* ... */
}
function updateTask(id, data) {
  /* ... */
}
function deleteTask(id) {
  /* ... */
}
```

### Factory Pattern

```javascript
// Criar elementos DOM
function createTaskCard(task) {
  const card = document.createElement("div");
  card.className = "task-card";
  card.dataset.taskId = task.id;
  // ...
  return card;
}
```

### Observer Pattern

```javascript
// Event listeners atuam como observers
document.addEventListener("click", (e) => {
  if (e.target.closest(".task-card")) {
    // Reagir a mudanças
  }
});
```

## 🔮 Futuras Melhorias

### Backend

- [ ] Autenticação JWT
- [ ] Rate limiting
- [ ] Logging estruturado
- [ ] Migração para PostgreSQL
- [ ] WebSocket para real-time
- [ ] Background jobs

### Frontend

- [ ] Service Worker (PWA)
- [ ] Offline support
- [ ] Framework moderno (React/Vue)
- [ ] TypeScript
- [ ] State management library
- [ ] Unit tests

### Infraestrutura

- [ ] CI/CD pipeline
- [ ] Monitoramento (Prometheus)
- [ ] Logs centralizados (ELK)
- [ ] Backups automáticos
- [ ] Kubernetes deployment

## 🔗 Recursos

- [Express.js Documentation](https://expressjs.com/)
- [better-sqlite3 API](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
