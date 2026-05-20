# Controle de Tempo

Sistema completo de rastreamento de tempo trabalhado em tasks.

## ⏱️ Métodos de Registro

### 1. Timer Automático

**Quando usar:**

- Trabalho contínuo e focado
- Tasks longas (>30min)
- Quando você lembra de iniciar

**Como usar:**

1. Expanda a task
2. Clique em **"Iniciar timer"**
3. Trabalhe na task
4. Clique em **"Parar timer"**

**Resultado:**

```
⏱️ 2h 15m | 15/05 09:00 até 11:15
   (Nota opcional)
```

### 2. Lançamento Manual

**Quando usar:**

- Esqueceu de iniciar o timer
- Trabalho já concluído
- Ajustes retroativos

**Como usar:**

1. Expanda a task
2. Na seção "Tempo", preencha:
   - **Início**: Data e hora
   - **Fim**: Data e hora
   - **Nota**: Contexto opcional
3. Clique em **"Registrar tempo manual"**

## 🎛️ Interface de Lançamento Manual

### Seletores de Data/Hora

```
┌─────────────────────────────────┐
│ Início                          │
│ [Selecionar data e hora]        │
│   ↓                             │
│ ┌───────────┬─────────┐        │
│ │ Data      │ Hora    │        │
│ │ 2026-05-15│ 09:00   │        │
│ └───────────┴─────────┘        │
│ [Limpar] [Hoje] [OK]           │
└─────────────────────────────────┘
```

### Botões de Ação

- **Limpar**: Remove data/hora selecionada
- **Hoje**: Define data/hora atual
- **OK**: Confirma seleção

## ⚠️ Detecção de Conflitos

O sistema valida:

```
❌ Período A: 09:00 - 11:00
❌ Período B: 10:30 - 12:00
      ↓
   Conflito!
```

### Mensagem de Erro

```
Conflito detectado!

O período selecionado sobrepõe:
• 09:00-11:00 | Task: Implementar API
• 10:30-12:00 | Task: Code review

Ajuste os horários.
```

## 📊 Visualização de Time Entries

### Lista por Task

Na task expandida:

```
⏱️ Tempo

Total: 5h 45m

📋 Entradas:
• 2h 30m | 15/05 09:00 até 11:30
  Desenvolvimento do backend

• 1h 15m | 15/05 14:00 até 15:15
  Code review

• 2h 00m | 15/05 16:00 até 18:00
  Testes e ajustes
```

## ⏲️ Timer Ativo

### Banner Global

Quando há timer rodando:

```
┌─────────────────────────────────────┐
│ ⏱️ Timer ativo                       │
│ Implementar endpoint de autenticação│
│ Projeto: Backend | Iniciado: 09:00 │
└─────────────────────────────────────┘
```

O banner aparece no topo da interface.

## 💡 Dicas

### Para Desenvolvedores

1. **Inicie o timer ao começar**
   - Não confie na memória
   - Use lembretes se necessário

2. **Pare ao pausar**
   - Reuniões
   - Almoço
   - Interrupções

3. **Lance retroativamente se esquecer**
   - Melhor tarde que nunca
   - Use aproximações razoáveis

4. **Adicione notas contextuais**
   - O que foi feito
   - Blockers encontrados
   - Decisões tomadas

## 🎯 Integração com Horas Trabalhadas

Todos os time entries alimentam o gráfico de horas:

```
Time Entry: 09:00 - 11:30
     ↓
Hora 9:  60 minutos → 🟩 100%
Hora 10: 60 minutos → 🟩 100%
Hora 11: 30 minutos → 🟩▓ 50%
```

Veja [Horas Trabalhadas](work-hours.md) para detalhes.

## 📈 Relatórios

O tempo registrado aparece em:

- Dashboard (tempo total)
- Cards de task (tempo por task)
- Timeline de atividades
- Relatórios de período
- Gráfico de horas trabalhadas

## 🔗 API

### Endpoints

```
POST /api/tasks/:id/timer/start
POST /api/tasks/:id/timer/stop
POST /api/tasks/:id/time-entries
GET  /api/tasks/:id/time-entries
```

Veja [Referência da API](../api/reference.md) para detalhes.
