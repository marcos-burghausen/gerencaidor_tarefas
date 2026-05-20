# Relatórios

Geração de relatórios consolidados de atividades e tempo.

## 📊 Tipos de Relatórios

### 1. Relatório Diário

Resumo do que foi feito no dia:

```
┌──────────────────────────────┐
│ Relatório Diário - 15/05/2026   │
├──────────────────────────────┤
│ ⏱️ Tempo Total: 8h 30m        │
│ ✅ Tasks Concluídas: 3         │
│ 🔄 Tasks em Andamento: 2      │
├──────────────────────────────┤
│ Atividades:                    │
│                                │
│ ✅ Implementar endpoint      │
│    2h 30m | Backend            │
│                                │
│ ✅ Code review               │
│    1h 15m | Backend            │
│                                │
│ 🔄 Documentar API            │
│    1h 30m | Documentação       │
└──────────────────────────────┘
```

### 2. Relatório Semanal

Consolidação da semana:

```
┌────────────────────────────────────┐
│ Relatório Semanal                    │
│ 13/05/2026 - 19/05/2026             │
├────────────────────────────────────┤
│ ⏱️ Tempo Total: 42h 15m            │
│ ✅ Tasks Concluídas: 15            │
│ 📊 Média diária: 8h 27m            │
├────────────────────────────────────┤
│ Por Projeto:                        │
│ Backend: 28h 45m (68%)             │
│ Frontend: 10h 30m (25%)            │
│ DevOps: 3h 00m (7%)                │
├────────────────────────────────────┤
│ Por Dia:                            │
│ Seg: 8h 30m                        │
│ Ter: 9h 15m                        │
│ Qua: 7h 45m                        │
│ Qui: 8h 30m                        │
│ Sex: 8h 15m                        │
└────────────────────────────────────┘
```

### 3. Relatório Mensal

Visão macro do mês:

```
┌──────────────────────────────┐
│ Relatório Mensal - Maio/2026   │
├──────────────────────────────┤
│ ⏱️ Tempo Total: 184h 30m     │
│ ✅ Tasks Concluídas: 67        │
│ 📊 Média/dia: 8h 23m         │
│ 📅 Dias trabalhados: 22       │
├──────────────────────────────┤
│ Top 3 Projetos:                │
│ 1. Backend: 120h (65%)         │
│ 2. Frontend: 45h (24%)         │
│ 3. DevOps: 19h 30m (11%)       │
└──────────────────────────────┘
```

## 📋 Formatos de Exportação

### Markdown

```markdown
# Relatório Diário - 15/05/2026

## Resumo

- Tempo: 8h 30m
- Tasks: 3 concluídas

## Atividades

### Backend

- [x] Implementar endpoint (2h 30m)
- [x] Code review (1h 15m)
```

### JSON

```json
{
  "date": "2026-05-15",
  "totalHours": 8.5,
  "completedTasks": 3,
  "activities": [
    {
      "task": "Implementar endpoint",
      "project": "Backend",
      "duration": 150,
      "status": "done"
    }
  ]
}
```

### CSV

```csv
Data,Task,Projeto,Tempo,Status
2026-05-15,Implementar endpoint,Backend,2.5,done
2026-05-15,Code review,Backend,1.25,done
```

## 📆 Seletor de Período

### Interface

```
┌──────────────────────────────┐
│ Gerar Relatório                   │
├──────────────────────────────┤
│ Período: [▼ Semanal]           │
│                                │
│ De:   [2026-05-13]             │
│ Até:  [2026-05-19]             │
│                                │
│ Projetos: [▼ Todos]           │
│                                │
│ Formato: [▼ Markdown]        │
│                                │
│ [Gerar Relatório]              │
└──────────────────────────────┘
```

### Opções de Período

- Diário
- Semanal
- Mensal
- Personalizado (de/até)

## 📊 Métricas Incluídas

### Tempo

- Total de horas
- Média diária
- Distribuição por projeto
- Distribuição por dia

### Tasks

- Total criadas
- Total concluídas
- Taxa de conclusão
- Por status
- Por prioridade

### Projetos

- Tempo por projeto
- Tasks por projeto
- Percentual de alocação

## 💡 Casos de Uso

### 1. Reunião de Status

"O que você fez essa semana?"

```
Gerar relatório semanal → Compartilhar
```

### 2. Timesheet

"Quantas horas trabalhei no projeto X?"

```
Relatório mensal → Filtrar projeto X
```

### 3. Análise de Produtividade

"Estou atingindo minha meta de horas?"

```
Relatório mensal → Média diária
```

### 4. Faturamento

"Quanto cobrar pelo projeto?"

```
Relatório por projeto → Total de horas × Valor/hora
```

## 🎯 Boas Práticas

### Geração Regular

- Diário: Fim do expediente
- Semanal: Sexta-feira
- Mensal: Último dia do mês

### Compartilhamento

```
Exportar → Markdown → Slack/Email
```

### Arquivo

```
reports/
  2026/
    05/
      daily/
        2026-05-15.md
      weekly/
        2026-W20.md
      monthly/
        2026-05.md
```

## 🔗 API

### Endpoints

```
GET /api/reports/daily?date=2026-05-15
GET /api/reports/weekly?start=2026-05-13&end=2026-05-19
GET /api/reports/monthly?year=2026&month=5
```

Veja [Referência da API](../api/reference.md).

## 📊 Visualizações Futuras

- Gráficos de pizza (tempo por projeto)
- Gráficos de barra (horas por dia)
- Heatmap (atividade ao longo do mês)
- Timeline visual

## 🔗 Próximos Passos

- [Tasks](tasks.md) - Dados fonte dos relatórios
- [Controle de Tempo](time-tracking.md) - Registros de tempo
- [Horas Trabalhadas](work-hours.md) - Visualização diária
