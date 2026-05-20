# Referência da API

Documentação completa da API REST do Task History Hub.

## 🌐 Base URL

```
http://localhost:3000/api
```

## 🔐 Autenticação

Atualmente não há autenticação implementada. A API é local.

## 📋 Tasks

### Listar Tasks

```http
GET /api/tasks
```

**Response:**

```json
[
  {
    "id": 1,
    "title": "Implementar endpoint",
    "description": "Criar rota POST /auth/login",
    "permanentNotes": "Token expira em 24h",
    "status": "in_progress",
    "priority": "high",
    "projectId": 1,
    "dueDate": "2026-05-20",
    "createdAt": "2026-05-15T12:00:00.000Z",
    "updatedAt": "2026-05-15T14:30:00.000Z",
    "projectName": "Backend - API Gateway",
    "projectColor": "#3b82f6"
  }
]
```

### Criar Task

```http
POST /api/tasks
```

**Request Body:**

```json
{
  "projectId": 1,
  "title": "Implementar endpoint",
  "description": "Criar rota POST /auth/login",
  "permanentNotes": "Token expira em 24h",
  "status": "todo",
  "priority": "high",
  "dueDate": "2026-05-20"
}
```

**Response:**

```json
{
  "id": 1,
  "title": "Implementar endpoint",
  "status": "todo",
  "priority": "high",
  "createdAt": "2026-05-15T12:00:00.000Z"
}
```

### Atualizar Task

```http
PUT /api/tasks/:id
```

**Request Body:**

```json
{
  "title": "Implementar endpoint de autenticação",
  "status": "in_progress",
  "priority": "critical"
}
```

**Response:**

```json
{
  "changes": 3,
  "history": [
    "Título mudou",
    "Status mudou de 'todo' para 'in_progress'",
    "Prioridade mudou de 'high' para 'critical'"
  ]
}
```

### Deletar Task

```http
DELETE /api/tasks/:id
```

**Response:**

```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

## ⏱️ Time Entries

### Iniciar Timer

```http
POST /api/tasks/:taskId/timer/start
```

**Response:**

```json
{
  "id": 1,
  "taskId": 1,
  "startTime": "2026-05-15T12:00:00.000Z",
  "endTime": null
}
```

### Parar Timer

```http
POST /api/tasks/:taskId/timer/stop
```

**Request Body (opcional):**

```json
{
  "note": "Desenvolvimento do backend completo"
}
```

**Response:**

```json
{
  "id": 1,
  "taskId": 1,
  "startTime": "2026-05-15T12:00:00.000Z",
  "endTime": "2026-05-15T14:30:00.000Z",
  "duration": 150,
  "note": "Desenvolvimento do backend completo"
}
```

### Registrar Tempo Manual

```http
POST /api/tasks/:taskId/time-entries
```

**Request Body:**

```json
{
  "startTime": "2026-05-15T09:00:00.000Z",
  "endTime": "2026-05-15T11:30:00.000Z",
  "note": "Trabalho retroativo"
}
```

**Response:**

```json
{
  "id": 2,
  "taskId": 1,
  "startTime": "2026-05-15T09:00:00.000Z",
  "endTime": "2026-05-15T11:30:00.000Z",
  "duration": 150,
  "note": "Trabalho retroativo"
}
```

### Listar Time Entries

```http
GET /api/tasks/:taskId/time-entries
```

**Response:**

```json
[
  {
    "id": 1,
    "taskId": 1,
    "startTime": "2026-05-15T12:00:00.000Z",
    "endTime": "2026-05-15T14:30:00.000Z",
    "duration": 150,
    "note": "Desenvolvimento do backend",
    "createdAt": "2026-05-15T12:00:00.000Z"
  }
]
```

## 📝 Progress & Notes

### Adicionar Progresso

```http
POST /api/tasks/:taskId/progress
```

**Request Body:**

```json
{
  "entry": "Endpoint implementado e testado"
}
```

**Response:**

```json
{
  "id": 1,
  "taskId": 1,
  "entry": "Endpoint implementado e testado",
  "createdAt": "2026-05-15T15:00:00.000Z"
}
```

### Adicionar Nota

```http
POST /api/tasks/:taskId/notes
```

**Request Body:**

```json
{
  "note": "Reunião com cliente agendada"
}
```

**Response:**

```json
{
  "id": 1,
  "taskId": 1,
  "note": "Reunião com cliente agendada",
  "createdAt": "2026-05-15T16:00:00.000Z"
}
```

## 📁 Projetos

### Listar Projetos

```http
GET /api/projects
```

**Response:**

```json
[
  {
    "id": 1,
    "name": "Backend - API Gateway",
    "description": "Desenvolvimento da API REST",
    "color": "#3b82f6",
    "createdAt": "2026-05-01T10:00:00.000Z"
  }
]
```

### Criar Projeto

```http
POST /api/projects
```

**Request Body:**

```json
{
  "name": "Frontend - Dashboard",
  "description": "Interface do usuário",
  "color": "#8b5cf6"
}
```

**Response:**

```json
{
  "id": 2,
  "name": "Frontend - Dashboard",
  "color": "#8b5cf6",
  "createdAt": "2026-05-15T17:00:00.000Z"
}
```

## ⏰ Horas Trabalhadas

### Obter Horas do Dia

```http
GET /api/work-hours/:date
```

**Exemplo:**

```http
GET /api/work-hours/2026-05-15
```

**Response:**

```json
{
  "date": "2026-05-15",
  "hoursWorked": 8.5,
  "notes": null,
  "calculated": true,
  "hourlyMinutes": [
    0, 0, 0, 0, 0, 0, 0, 0, 30, 60, 60, 60, 0, 60, 60, 60, 60, 60, 30, 0, 0, 0,
    0, 0
  ],
  "timestamps": {
    "firstEntry": "2026-05-15T11:30:00.000Z",
    "lastEntry": "2026-05-15T20:30:00.000Z"
  }
}
```

### Salvar/Atualizar Horas

```http
POST /api/work-hours
```

**Request Body:**

```json
{
  "date": "2026-05-15",
  "hoursWorked": 8.5,
  "notes": "Dia produtivo"
}
```

**Response:**

```json
{
  "success": true,
  "date": "2026-05-15",
  "hoursWorked": 8.5
}
```

## 📊 Histórico

### Obter Histórico Geral

```http
GET /api/history?limit=50
```

**Query Parameters:**

- `limit` (opcional): Número de entradas (padrão: 50)

**Response:**

```json
[
  {
    "id": 1,
    "taskId": 1,
    "action": "status_changed",
    "details": "Status mudou de 'todo' para 'in_progress'",
    "createdAt": "2026-05-15T12:00:00.000Z",
    "taskTitle": "Implementar endpoint",
    "projectName": "Backend - API Gateway"
  }
]
```

### Obter Histórico de Task

```http
GET /api/tasks/:taskId/history
```

**Response:**

```json
[
  {
    "id": 1,
    "action": "created",
    "details": "Task criada",
    "createdAt": "2026-05-15T10:00:00.000Z"
  },
  {
    "id": 2,
    "action": "status_changed",
    "details": "Status mudou de 'todo' para 'in_progress'",
    "createdAt": "2026-05-15T12:00:00.000Z"
  }
]
```

## 📚 Base de Consulta

### Listar Referências

```http
GET /api/references
```

**Query Parameters:**

- `category` (opcional): Filtrar por categoria
- `favorite` (opcional): Apenas favoritos (true/false)

**Response:**

```json
[
  {
    "id": 1,
    "title": "Como fazer deploy",
    "content": "<p>Passos para deploy...</p>",
    "category": "processes",
    "favorite": true,
    "createdAt": "2026-05-10T14:00:00.000Z",
    "updatedAt": "2026-05-15T10:00:00.000Z"
  }
]
```

### Criar Referência

```http
POST /api/references
```

**Request Body:**

```json
{
  "title": "Como configurar Docker",
  "content": "<p>Passos...</p>",
  "category": "processes",
  "favorite": false
}
```

## 📈 Estatísticas

### Dashboard Stats

```http
GET /api/stats/dashboard
```

**Response:**

```json
{
  "totalTasks": 25,
  "todoTasks": 12,
  "inProgressTasks": 8,
  "doneTasks": 5,
  "totalHours": 42.5
}
```

### Stats por Projeto

```http
GET /api/stats/projects/:projectId
```

**Response:**

```json
{
  "projectId": 1,
  "projectName": "Backend - API Gateway",
  "totalTasks": 15,
  "completedTasks": 8,
  "totalHours": 28.5,
  "avgTimePerTask": 1.9
}
```

## ❌ Códigos de Erro

| Código | Significado                                    |
| ------ | ---------------------------------------------- |
| 200    | Sucesso                                        |
| 201    | Criado com sucesso                             |
| 400    | Bad Request - dados inválidos                  |
| 404    | Not Found - recurso não existe                 |
| 409    | Conflict - conflito de dados (ex: timer ativo) |
| 500    | Internal Server Error                          |

### Formato de Erro

```json
{
  "error": "Timer already active",
  "details": "Stop current timer before starting a new one"
}
```

## 🔍 Validações

### Task

- `title`: obrigatório, string não vazia
- `projectId`: obrigatório, deve existir
- `status`: enum ['todo', 'in_progress', 'done']
- `priority`: enum ['low', 'medium', 'high', 'critical']
- `dueDate`: ISO 8601 date ou null

### Time Entry

- `startTime`: obrigatório, ISO 8601 timestamp
- `endTime`: obrigatório, ISO 8601 timestamp
- `endTime` deve ser maior que `startTime`
- Não pode sobrepor outro time entry

### Project

- `name`: obrigatório, string não vazia
- `color`: formato hex (#RRGGBB)

## 🧪 Testando a API

### cURL

```bash
# Listar tasks
curl http://localhost:3000/api/tasks

# Criar task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 1,
    "title": "Nova task",
    "status": "todo",
    "priority": "medium"
  }'

# Iniciar timer
curl -X POST http://localhost:3000/api/tasks/1/timer/start
```

### JavaScript (Fetch)

```javascript
// Listar tasks
const tasks = await fetch("/api/tasks").then((r) => r.json());

// Criar task
const newTask = await fetch("/api/tasks", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    projectId: 1,
    title: "Nova task",
    status: "todo",
    priority: "medium",
  }),
}).then((r) => r.json());
```

## 🔗 Rate Limiting

Atualmente não há rate limiting implementado.

Para produção, considere adicionar:

```javascript
const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests
});

app.use("/api/", limiter);
```

## 📝 Changelog da API

### v1.0.0 (Atual)

- Endpoints básicos de CRUD
- Timer automático
- Lançamento manual de tempo
- Horas trabalhadas com cálculo
- Histórico completo
- Base de consulta

### Próximas Versões

- Autenticação
- Webhooks
- Paginação
- Filtros avançados
- WebSocket para updates em tempo real
