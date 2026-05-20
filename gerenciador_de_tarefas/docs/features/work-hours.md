# Horas Trabalhadas

Visualização gráfica de 24 horas mostrando períodos trabalhados.

## 📊 Visualização

### Barra de 24 Horas

Gráfico horizontal mostrando cada hora do dia:

```
0  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20 21 22 23
░░ ░░ ░░ ░░ ░░ ░░ ░░ ░░ ██ ██ ██ ▓▓ ░░ ░░ ██ ██ ██ ██ ░░ ░░ ░░ ░░ ░░ ░░
```

Legenda:

- ░░ Cinza - Não trabalhado
- ▓▓ Gradiente - Parcialmente trabalhado
- ██ Verde - Totalmente trabalhado

### Segção Expandível

Locale-se na seção de filtros:

```
┌────────────────────────────┐
│ ⏰ Horas Trabalhadas    [▼] │
├────────────────────────────┤
│ Data: [2026-05-15] [Hoje]  │
│                            │
│ Gráfico de 24 horas...     │
│                            │
│ 🔵 Não trabalhado          │
│ 🟩 Trabalhado              │
└────────────────────────────┘
```

Clique em **[▼]** para expandir ou recolher.

## 📅 Navegação de Data

### Seletor de Data

Escolha a data para visualizar:

1. Clique no campo de data
2. Selecione no calendário
3. OU clique em **"Hoje"**

### Botão "Hoje"

Atalho para voltar à data atual:

```javascript
Clique "Hoje" → Data = hoje() → Carrega gráfico
```

## 🔢 Cálculo Automático

### Fonte de Dados

O gráfico é calculado a partir de:

```
Time Entries da data selecionada
     ↓
Agrupa por hora
     ↓
Soma minutos de cada hora
     ↓
Gráfico visual
```

### Exemplo de Cálculo

**Time Entries:**

```
1. 08:30 - 10:15 = 1h 45m
2. 14:00 - 17:30 = 3h 30m
```

**Distribuição por Hora:**

```
Hora 08: 30 minutos (50%)
Hora 09: 60 minutos (100%)
Hora 10: 15 minutos (25%)
Hora 14: 60 minutos (100%)
Hora 15: 60 minutos (100%)
Hora 16: 60 minutos (100%)
Hora 17: 30 minutos (50%)

Total: 5h 15m
```

## 🎨 Visualização

### Horas Completas (100%)

Cor verde sólida:

```css
background: #10b981;
```

### Horas Parciais

Gradiente proporcional:

```css
50% trabalhado:
background: linear-gradient(
  to right,
  #10b981 50%,      /* Verde: trabalhado */
  rgba(255,255,255,0.1) 50%  /* Cinza: não trabalhado */
)
```

### Horas Não Trabalhadas

Cinza transparente:

```css
background: rgba(255, 255, 255, 0.1);
```

## 📊 Exemplos Visuais

### Dia Típico de Trabalho

```
Horas trabalhadas: 8h 30m

0-7:   ░░░░░░░░ (dormindo)
8:     ▓▓ (começou 08:30)
9-11:  ███ (trabalho)
12:    ░░ (almoço)
13-17: █████ (trabalho)
18-23: ░░░░░░ (livre)
```

### Meio Período

```
Horas trabalhadas: 4h 15m

0-8:   ░░░░░░░░░
9-12:  ████
13:    ▓▓ (parou 13:15)
14-23: ░░░░░░░░░░
```

## 🔄 Atualização Automática

O gráfico é atualizado quando:

- Timer é parado
- Tempo manual é registrado
- Data é alterada

```javascript
Ação (timer/manual) → Recarrega gráfico
```

## 🌐 Timezone

O sistema usa **UTC-3** (horário de Brasília).

### Ajuste Automático

```javascript
// Server (UTC container)
const timezoneOffset = -3;
const localHour = timestamp.getUTCHours() + timezoneOffset;
```

### Exemplo

```
Time Entry: 2026-05-15 12:00:00 UTC
     ↓
Timezone: UTC-3
     ↓
Hora local: 09:00
     ↓
Gráfico mostra na hora 9
```

## 📊 Detalhes Técnicos

### Estrutura de Dados

API retorna:

```json
{
  "date": "2026-05-15",
  "hoursWorked": 8.5,
  "calculated": true,
  "hourlyMinutes": [
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0, // 0-7
    30,
    60,
    60,
    60,
    0,
    60,
    60,
    60, // 8-15
    60,
    60,
    30,
    0,
    0,
    0,
    0,
    0 // 16-23
  ],
  "timestamps": {
    "firstEntry": "2026-05-15T11:30:00.000Z",
    "lastEntry": "2026-05-15T20:30:00.000Z"
  }
}
```

### Renderização

```javascript
function renderWorkHours(data) {
  for (let hour = 0; hour < 24; hour++) {
    const minutes = data.hourlyMinutes[hour];
    const percentage = (minutes / 60) * 100;

    if (percentage === 0) {
      // Cinza
    } else if (percentage === 100) {
      // Verde sólido
    } else {
      // Gradiente
    }
  }
}
```

## 💡 Casos de Uso

### 1. Review Diário

"Quanto trabalhei hoje?"

```
Clique "Hoje" → Visualize o gráfico
```

### 2. Análise Histórica

"Quanto trabalhei na segunda passada?"

```
Selecione a data → Veja o gráfico
```

### 3. Identificação de Padrões

"Em que horários sou mais produtivo?"

```
Revise múltiplos dias → Identifique padrões
```

### 4. Validação de Timesheet

"Esqueci de registrar alguma hora?"

```
Compare gráfico com memória do dia
```

## 🔗 Integração

### Com Tasks

Todos os time entries das tasks:

```
Task 1: 08:30-10:00 (1h 30m)
Task 2: 14:00-17:30 (3h 30m)
     ↓
Gráfico consolida tudo
```

### Com Relatórios

As horas trabalhadas aparecem em:

- Relatórios diários
- Relatórios semanais
- Dashboard (tempo total)

## 🎯 Próximos Passos

- [Controle de Tempo](time-tracking.md) - Timer e lançamentos
- [Tasks](tasks.md) - Gerenciamento de tarefas
- [Relatórios](reports.md) - Análise de dados
