# Banco de Dados

Documentação completa do schema e operações do banco de dados SQLite.

## 💾 Tecnologia

- **SQLite** 3.x
- **Driver:** better-sqlite3 (Node.js)
- **Arquivo:** `data/task-history.db`
- **Mode:** WAL (Write-Ahead Logging)

## 🗂️ Schema

### Tabela: projects

```sql
CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Campos:**

| Campo       | Tipo     | Restrição   | Descrição         |
| ----------- | -------- | ----------- | ----------------- |
| id          | INTEGER  | PK, AUTO    | ID único          |
| name        | TEXT     | NOT NULL    | Nome do projeto   |
| description | TEXT     | -           | Descrição/escopo  |
| color       | TEXT     | NOT NULL    | Cor hex (#RRGGBB) |
| created_at  | DATETIME | DEFAULT NOW | Data de criação   |

**Índices:**

```sql
CREATE INDEX idx_projects_name ON projects(name);
```

### Tabela: tasks

```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  permanent_notes TEXT,
  status TEXT NOT NULL DEFAULT 'todo',
  priority TEXT NOT NULL DEFAULT 'medium',
  due_date DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
```

**Campos:**

| Campo           | Tipo     | Restrição    | Descrição                           |
| --------------- | -------- | ------------ | ----------------------------------- |
| id              | INTEGER  | PK, AUTO     | ID único                            |
| project_id      | INTEGER  | FK, NOT NULL | Projeto vinculado                   |
| title           | TEXT     | NOT NULL     | Título da task                      |
| description     | TEXT     | -            | Contexto/detalhes                   |
| permanent_notes | TEXT     | -            | Observações permanentes             |
| status          | TEXT     | NOT NULL     | 'todo', 'in_progress', 'done'       |
| priority        | TEXT     | NOT NULL     | 'low', 'medium', 'high', 'critical' |
| due_date        | DATE     | -            | Prazo (YYYY-MM-DD)                  |
| created_at      | DATETIME | DEFAULT NOW  | Criação                             |
| updated_at      | DATETIME | DEFAULT NOW  | Última atualização                  |

**Índices:**

```sql
CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
```

### Tabela: task_history

```sql
CREATE TABLE task_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);
```

**Campos:**

| Campo      | Tipo     | Restrição    | Descrição            |
| ---------- | -------- | ------------ | -------------------- |
| id         | INTEGER  | PK, AUTO     | ID único             |
| task_id    | INTEGER  | FK, NOT NULL | Task relacionada     |
| action     | TEXT     | NOT NULL     | Tipo de ação         |
| details    | TEXT     | -            | Descrição da mudança |
| created_at | DATETIME | DEFAULT NOW  | Quando ocorreu       |

**Ações Comuns:**

- `created` - Task criada
- `status_changed` - Status alterado
- `priority_changed` - Prioridade alterada
- `title_changed` - Título alterado
- `description_updated` - Descrição atualizada
- `time_recorded` - Tempo registrado
- `note_added` - Nota adicionada
- `progress_added` - Progresso adicionado

**Índices:**

```sql
CREATE INDEX idx_history_task ON task_history(task_id);
CREATE INDEX idx_history_created ON task_history(created_at DESC);
```

### Tabela: time_entries

```sql
CREATE TABLE time_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  note TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);
```

**Campos:**

| Campo      | Tipo     | Restrição    | Descrição                |
| ---------- | -------- | ------------ | ------------------------ |
| id         | INTEGER  | PK, AUTO     | ID único                 |
| task_id    | INTEGER  | FK, NOT NULL | Task relacionada         |
| start_time | DATETIME | NOT NULL     | Início do período        |
| end_time   | DATETIME | -            | Fim (null = timer ativo) |
| note       | TEXT     | -            | Nota contextual          |
| created_at | DATETIME | DEFAULT NOW  | Registro criado          |

**Índices:**

```sql
CREATE INDEX idx_time_entries_task ON time_entries(task_id);
CREATE INDEX idx_time_entries_start ON time_entries(start_time);
```

### Tabela: progress_entries

```sql
CREATE TABLE progress_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  entry TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);
```

**Campos:**

| Campo      | Tipo     | Restrição    | Descrição              |
| ---------- | -------- | ------------ | ---------------------- |
| id         | INTEGER  | PK, AUTO     | ID único               |
| task_id    | INTEGER  | FK, NOT NULL | Task relacionada       |
| entry      | TEXT     | NOT NULL     | Descrição do progresso |
| created_at | DATETIME | DEFAULT NOW  | Quando registrado      |

**Índices:**

```sql
CREATE INDEX idx_progress_task ON progress_entries(task_id);
```

### Tabela: task_notes

```sql
CREATE TABLE task_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  note TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);
```

**Campos:**

| Campo      | Tipo     | Restrição    | Descrição        |
| ---------- | -------- | ------------ | ---------------- |
| id         | INTEGER  | PK, AUTO     | ID único         |
| task_id    | INTEGER  | FK, NOT NULL | Task relacionada |
| note       | TEXT     | NOT NULL     | Conteúdo da nota |
| created_at | DATETIME | DEFAULT NOW  | Quando criada    |

**Índices:**

```sql
CREATE INDEX idx_notes_task ON task_notes(task_id);
```

### Tabela: work_hours

```sql
CREATE TABLE work_hours (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date DATE NOT NULL UNIQUE,
  hours_worked REAL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Campos:**

| Campo        | Tipo     | Restrição        | Descrição         |
| ------------ | -------- | ---------------- | ----------------- |
| id           | INTEGER  | PK, AUTO         | ID único          |
| date         | DATE     | UNIQUE, NOT NULL | Data (YYYY-MM-DD) |
| hours_worked | REAL     | -                | Total de horas    |
| notes        | TEXT     | -                | Notas do dia      |
| created_at   | DATETIME | DEFAULT NOW      | Criação           |
| updated_at   | DATETIME | DEFAULT NOW      | Atualização       |

**Índices:**

```sql
CREATE INDEX idx_work_hours_date ON work_hours(date);
```

### Tabela: references

```sql
CREATE TABLE references (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  favorite INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Campos:**

| Campo      | Tipo     | Restrição   | Descrição     |
| ---------- | -------- | ----------- | ------------- |
| id         | INTEGER  | PK, AUTO    | ID único      |
| title      | TEXT     | NOT NULL    | Título        |
| content    | TEXT     | NOT NULL    | Conteúdo HTML |
| category   | TEXT     | -           | Categoria     |
| favorite   | INTEGER  | DEFAULT 0   | 0=não, 1=sim  |
| created_at | DATETIME | DEFAULT NOW | Criação       |
| updated_at | DATETIME | DEFAULT NOW | Atualização   |

**Índices:**

```sql
CREATE INDEX idx_references_category ON references(category);
CREATE INDEX idx_references_favorite ON references(favorite);
```

## 🔗 Relacionamentos

```
projects
  │
  ├── 1:N ── tasks
              │
              ├── 1:N ── task_history
              ├── 1:N ── time_entries
              ├── 1:N ── progress_entries
              └── 1:N ── task_notes

work_hours (independente)
references (independente)
```

## 🔒 Integridade Referencial

### Foreign Keys Habilitadas

```javascript
db.pragma("foreign_keys = ON");
```

### Cascade Delete

Ao deletar um projeto:

```sql
DELETE FROM projects WHERE id = 1;
-- Automaticamente deleta:
-- - Tasks do projeto
-- - Histórico das tasks
-- - Time entries das tasks
-- - Progress entries das tasks
-- - Notas das tasks
```

## ⚡ Otimizações

### WAL Mode

```javascript
db.pragma("journal_mode = WAL");
```

**Benefícios:**

- Leituras concorrentes
- Melhor performance de escrita
- Sem lock durante reads

### Synchronous Mode

```javascript
db.pragma("synchronous = NORMAL");
```

**Tradeoff:**

- Performance: NORMAL > FULL
- Segurança: FULL > NORMAL
- NORMAL é seguro na maioria dos casos

### Prepared Statements

```javascript
// RUIM: Query dinâmica (lento + SQLi risk)
db.exec(`SELECT * FROM tasks WHERE id = ${id}`);

// BOM: Prepared statement (rápido + seguro)
const stmt = db.prepare("SELECT * FROM tasks WHERE id = ?");
const task = stmt.get(id);
```

### Transações

```javascript
// Múltiplas operações em uma transação
const updateTaskAndHistory = db.transaction((id, changes) => {
  updateTaskStmt.run(changes, id);
  insertHistoryStmt.run(id, "updated", JSON.stringify(changes));
});

// Uso
updateTaskAndHistory(1, { status: "done" });
// Commit automático se sucesso
// Rollback automático se erro
```

## 🔍 Queries Comuns

### Listar Tasks com Projeto

```sql
SELECT
  t.*,
  p.name AS project_name,
  p.color AS project_color
FROM tasks t
INNER JOIN projects p ON t.project_id = p.id
ORDER BY t.updated_at DESC;
```

### Tasks com Tempo Total

```sql
SELECT
  t.id,
  t.title,
  SUM(
    CAST((julianday(te.end_time) - julianday(te.start_time)) * 24 * 60 AS INTEGER)
  ) AS total_minutes
FROM tasks t
LEFT JOIN time_entries te ON t.id = te.task_id
WHERE te.end_time IS NOT NULL
GROUP BY t.id;
```

### Histórico com Dados da Task

```sql
SELECT
  h.*,
  t.title AS task_title,
  p.name AS project_name
FROM task_history h
INNER JOIN tasks t ON h.task_id = t.id
INNER JOIN projects p ON t.project_id = p.id
ORDER BY h.created_at DESC
LIMIT 50;
```

### Horas Trabalhadas do Dia

```sql
SELECT
  task_id,
  start_time,
  end_time,
  CAST((julianday(end_time) - julianday(start_time)) * 24 * 60 AS INTEGER) AS minutes
FROM time_entries
WHERE DATE(start_time) = '2026-05-15'
  AND end_time IS NOT NULL
ORDER BY start_time;
```

## 🔧 Funções JavaScript

### Cálculo de Work Hours

```javascript
function calculateWorkHoursFromTasks(date) {
  const timezoneOffset = -3; // UTC-3
  const hourlyMinutes = new Array(24).fill(0);

  // Busca time entries do dia
  const entries = db
    .prepare(
      `
    SELECT start_time, end_time
    FROM time_entries
    WHERE DATE(start_time) = ? AND end_time IS NOT NULL
  `,
    )
    .all(date);

  // Calcula minutos por hora
  entries.forEach((entry) => {
    const start = new Date(entry.start_time);
    const end = new Date(entry.end_time);

    let current = new Date(start);

    while (current < end) {
      const hour = current.getUTCHours() + timezoneOffset;
      const nextHour = new Date(current);
      nextHour.setUTCMinutes(0, 0, 0);
      nextHour.setUTCHours(nextHour.getUTCHours() + 1);

      const segmentEnd = nextHour < end ? nextHour : end;
      const minutes = (segmentEnd - current) / 60000;

      if (hour >= 0 && hour < 24) {
        hourlyMinutes[hour] += Math.round(minutes);
      }

      current = nextHour;
    }
  });

  const totalMinutes = hourlyMinutes.reduce((sum, m) => sum + m, 0);

  return {
    date,
    hoursWorked: totalMinutes / 60,
    hourlyMinutes,
    totalMinutes,
  };
}
```

## 💾 Backup e Restore

### Backup Manual

```bash
cp data/task-history.db data/backup-$(date +%Y%m%d).db
```

### Backup Automático (cron)

```bash
# Adicionar ao crontab
0 2 * * * cd /pioneira/docker/My/vikunja && cp data/task-history.db data/backup-$(date +\%Y\%m\%d).db
```

### Restore

```bash
docker compose stop task-history-hub
cp data/backup-20260515.db data/task-history.db
docker compose start task-history-hub
```

### Exportar para SQL

```bash
sqlite3 data/task-history.db .dump > backup.sql
```

### Importar de SQL

```bash
sqlite3 data/task-history-new.db < backup.sql
```

## 🔍 Manutenção

### Vacuum

Reduzir tamanho do arquivo:

```bash
sqlite3 data/task-history.db "VACUUM;"
```

### Analyze

Atualizar estatísticas dos índices:

```bash
sqlite3 data/task-history.db "ANALYZE;"
```

### Integrity Check

Verificar integridade:

```bash
sqlite3 data/task-history.db "PRAGMA integrity_check;"
```

## 📦 Migrações

O sistema cria todas as tabelas automaticamente na primeira execução via `db.js` -> `init()`.

Para adicionar novas features:

1. Edite `db.js`
2. Adicione nova tabela em `init()`:
   ```javascript
   db.exec(`
     CREATE TABLE IF NOT EXISTS nova_tabela (
       id INTEGER PRIMARY KEY,
       campo TEXT
     );
   `);
   ```
3. Reinicie container:
   ```bash
   docker compose restart task-history-hub
   ```

## 🔗 Recursos

- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [better-sqlite3 API](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md)
- [SQLite Performance Tuning](https://www.sqlite.org/pragma.html#pragma_optimize)
