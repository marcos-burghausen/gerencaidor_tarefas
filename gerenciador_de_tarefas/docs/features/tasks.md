# Gerenciamento de Tasks

Guia completo sobre criação, edição e gerenciamento de tasks no Task History Hub.

## 📋 Visão Geral

Tasks (tarefas) são o coração do sistema. Cada task representa uma unidade de trabalho com:

- ✅ Título e descrição
- 🏷️ Status e prioridade
- 📅 Prazo (due date)
- 📁 Vínculo com projeto
- ⏱️ Rastreamento de tempo
- 📝 Notas e progressos
- 📜 Histórico completo de mudanças

## ➕ Criando uma Nova Task

### Formulário de Criação

Localizado na seção **"Registrar trabalho"**, lado direito da interface.

#### Campos do Formulário

| Campo                       | Tipo     | Obrigatório | Descrição                                 |
| --------------------------- | -------- | ----------- | ----------------------------------------- |
| **Projeto**                 | Select   | ✅ Sim      | Projeto ao qual a task pertence           |
| **Título**                  | Texto    | ✅ Sim      | Nome curto e descritivo da task           |
| **Contexto**                | Textarea | ❌ Não      | Detalhes, links, combinados, observações  |
| **Observações permanentes** | Textarea | ❌ Não      | Acordos e pontos de atenção que não mudam |
| **Status**                  | Select   | ✅ Sim      | A fazer, Em andamento, ou Concluída       |
| **Prioridade**              | Select   | ✅ Sim      | Baixa, Média, Alta, ou Crítica            |
| **Prazo**                   | Date     | ❌ Não      | Data limite para conclusão                |

### Exemplo de Criação

```
Projeto: Backend - API Gateway
Título: Implementar endpoint de autenticação
Contexto:
  - Criar rota POST /auth/login
  - Validar credenciais com bcrypt
  - Retornar JWT token
  - Documentar no Swagger

Observações permanentes:
  - Token expira em 24h
  - Refresh token tem 30 dias
  - Usar padrão definido no RFC-001

Status: A fazer
Prioridade: Alta
Prazo: 2026-05-20
```

### Validações

!!! warning "Validações Automáticas" - ❌ Título não pode ser vazio - ❌ Projeto deve ser selecionado - ❌ Status deve ser válido - ❌ Prioridade deve ser válida

## 📊 Estrutura do Card de Task

### Visualização Recolhida

```
┌────────────────────────────────────────────────────┐
│ 🟦 Backend - API Gateway                           │
│ Implementar endpoint de autenticação               │
│                      [A fazer] [Alta] [Expandir] ▶ │
└────────────────────────────────────────────────────┘
```

Componentes:

- **Pill colorido** (🟦) - Cor do projeto
- **Nome do projeto** - Em cinza
- **Título da task** - Em destaque
- **Badges** - Status e prioridade
- **Indicador** - "Expandir" ou "Recolher"

### Visualização Expandida

Ao clicar no card, ele expande mostrando:

```
┌────────────────────────────────────────────────────┐
│ 🟦 Backend - API Gateway                           │
│ Implementar endpoint de autenticação               │
│                      [A fazer] [Alta] [Recolher] ▼ │
├────────────────────────────────────────────────────┤
│ Descrição:                                         │
│ - Criar rota POST /auth/login                      │
│ - Validar credenciais com bcrypt                   │
│ ...                                                │
│                                                    │
│ 📝 Campos Editáveis                                │
│ ┌──────────────────────────────────────────┐     │
│ │ Título: [____________________________]   │     │
│ │ Status: [A fazer ▼] Prioridade: [Alta ▼]│     │
│ │ Prazo:  [2026-05-20] Projeto: [Select▼] │     │
│ └──────────────────────────────────────────┘     │
│ [Salvar alterações]                              │
│                                                    │
│ 📈 Progresso                                       │
│ [Lista de entradas de progresso]                  │
│ [Campo + Botão para adicionar]                    │
│                                                    │
│ ⏱️ Tempo                                            │
│ [Timer + Lançamento manual]                       │
│ [Lista de time entries]                           │
│                                                    │
│ 💬 Notas                                           │
│ [Campo + Botão para adicionar]                    │
└────────────────────────────────────────────────────┘
```

## ✏️ Editando uma Task

### Campos Editáveis

Ao expandir a task, você pode editar:

1. **Título** - Campo de texto
2. **Status** - Dropdown com 3 opções
3. **Prioridade** - Dropdown com 4 opções
4. **Prazo** - Date picker
5. **Projeto** - Select com todos os projetos
6. **Descrição** - Textarea grande
7. **Observações** - Textarea para notas permanentes

### Como Salvar Mudanças

1. Expanda a task clicando nela
2. Modifique os campos desejados
3. Clique no botão **"Salvar alterações"**

!!! success "Histórico Automático"
Todas as mudanças são registradas no histórico com timestamp e detalhes do que foi alterado.

### Mudanças que Geram Histórico

| Ação                | Registro no Histórico             |
| ------------------- | --------------------------------- |
| Mudar status        | ✅ "Status mudou de X para Y"     |
| Mudar prioridade    | ✅ "Prioridade mudou de X para Y" |
| Mudar título        | ✅ "Título mudou"                 |
| Mudar projeto       | ✅ "Projeto mudou"                |
| Mudar prazo         | ✅ "Prazo alterado"               |
| Alterar descrição   | ✅ "Descrição atualizada"         |
| Alterar observações | ✅ "Observações atualizadas"      |

## 🏷️ Status da Task

### Opções Disponíveis

| Status           | Badge      | Significado                      |
| ---------------- | ---------- | -------------------------------- |
| **A fazer**      | 🔵 Azul    | Task não iniciada                |
| **Em andamento** | 🟡 Amarelo | Task sendo trabalhada ativamente |
| **Concluída**    | 🟢 Verde   | Task finalizada                  |

### Workflow Sugerido

```
📝 Criar → 🔵 A fazer → 🟡 Em andamento → 🟢 Concluída
```

### Filtrar por Status

Na seção de filtros, clique em **"Status ▼"**:

```
☐ A fazer
☐ Em andamento
☐ Concluída
```

- Sem nenhuma marcada = mostra todos
- Marque uma ou mais para filtrar

## 🎯 Prioridade da Task

### Níveis de Prioridade

| Prioridade  | Badge         | Uso Recomendado                       |
| ----------- | ------------- | ------------------------------------- |
| **Baixa**   | 🟦 Azul claro | Tasks sem urgência, melhorias futuras |
| **Média**   | 🟨 Amarelo    | Tasks do dia-a-dia, fluxo normal      |
| **Alta**    | 🟧 Laranja    | Tasks urgentes, impacto no prazo      |
| **Crítica** | 🟥 Vermelho   | Bloqueadores, problemas em produção   |

### Boas Práticas

!!! tip "Usando Prioridades" - 🟥 **Crítica**: Use apenas para emergências reais - 🟧 **Alta**: Tasks que afetam deadlines importantes - 🟨 **Média**: A maioria das tasks do dia-a-dia - 🟦 **Baixa**: Backlog, melhorias futuras

### Filtrar por Prioridade

```
☐ Baixa
☐ Média
☐ Alta
☐ Crítica
```

Combine com filtro de status para visualizações específicas:

- Tasks Críticas Em Andamento
- Tasks de Alta Prioridade A Fazer

## 📁 Vinculação com Projetos

### Importância do Projeto

Toda task deve estar vinculada a um projeto porque:

1. **Organização** - Agrupa tasks relacionadas
2. **Contexto** - Identifica o escopo do trabalho
3. **Filtros** - Permite focar em um projeto específico
4. **Relatórios** - Gera métricas por projeto
5. **Visualização** - Cor do projeto aparece no card

### Mudando de Projeto

1. Expanda a task
2. No campo "Projeto", selecione outro projeto
3. Clique em "Salvar alterações"

!!! warning "Histórico Preservado"
O histórico da task é mantido ao mudar de projeto.

### Filtrar por Projeto

```
Projetos ▼
☐ Backend - API Gateway
☐ Frontend - Dashboard
☐ DevOps - Infraestrutura
```

## 📅 Prazo (Due Date)

### Configurando Prazo

1. No formulário ou ao editar, clique no campo "Prazo"
2. Selecione a data no calendário
3. Salve a task

### Prazo Vencido

!!! info "Visual de Prazo"
Tasks com prazo vencido podem ter indicação visual (funcionalidade futura).

### Removendo Prazo

Para remover um prazo:

1. Limpe o campo de data
2. Salve alterações
3. O prazo será definido como `null`

## 📝 Descrição e Observações

### Diferença Entre Campos

| Campo           | Propósito                       | Quando Usar                 |
| --------------- | ------------------------------- | --------------------------- |
| **Descrição**   | Contexto atual, links, detalhes | Informações que podem mudar |
| **Observações** | Acordos permanentes, regras     | Informações que não mudam   |

### Exemplo Prático

**Descrição:**

```
Sprint atual: Fase 2 do projeto
Endpoints a desenvolver:
- POST /users (criar usuário)
- GET /users/:id (buscar usuário)
- PUT /users/:id (atualizar usuário)

Links úteis:
- Figma: https://figma.com/...
- Jira: PROJ-123
```

**Observações Permanentes:**

```
Regras de negócio:
- Email deve ser único
- Senha mínimo 8 caracteres
- Validar CPF com algoritmo padrão

Decisões arquiteturais:
- Usar bcrypt para hash de senha
- JWT com expiração de 24h
- Rate limit: 100 req/min por IP
```

## 🔍 Buscando Tasks

### Campo de Busca

Digite no campo **"Buscar titulo ou descricao"** para filtrar tasks em tempo real.

A busca procura em:

- ✅ Título da task
- ✅ Descrição
- ✅ Observações

### Busca Case-Insensitive

```
"autenticação" encontra:
- "Implementar AUTENTICAÇÃO"
- "Sistema de autenticação JWT"
- "autenticação oauth"
```

### Combinando Busca com Filtros

```
Busca: "endpoint"
Status: ☑ Em andamento
Prioridade: ☑ Alta
Projeto: ☑ Backend - API Gateway
```

Resultado: Tasks em andamento, alta prioridade, do projeto Backend, que contenham "endpoint".

## 📊 Progresso e Notas

### Registrando Progresso

Progresso = marcos alcançados durante o trabalho na task.

**Como adicionar:**

1. Expanda a task
2. Na seção "Progresso", digite:
   ```
   Endpoint POST /users implementado e testado
   ```
3. Clique em "Registrar progresso"

**Resultado:**

```
📈 Endpoint POST /users implementado e testado
   15/05/2026 14:30
```

### Registrando Notas

Notas = informações contextuais, lembretes, combinados.

**Como adicionar:**

1. Role até o final da task expandida
2. Digite a nota:
   ```
   Reunião com cliente agendada para terça 14h
   ```
3. Clique em "Registrar nota"

**Resultado:**

```
💬 Reunião com cliente agendada para terça 14h
   15/05/2026 16:45
```

### Diferença: Progresso vs Nota

| Aspecto       | Progresso                   | Nota                              |
| ------------- | --------------------------- | --------------------------------- |
| **Propósito** | Marcos técnicos completados | Contexto, lembretes               |
| **Exemplo**   | "API integrada com sucesso" | "Cliente pediu mudança no layout" |
| **Uso**       | Documentar avanço técnico   | Registrar decisões/eventos        |

## ⏱️ Rastreamento de Tempo

Veja detalhes completos em [Controle de Tempo](time-tracking.md).

### Resumo Rápido

**Timer Automático:**

```
[▶ Iniciar timer]  ou  [⏸ Parar timer]
```

**Lançamento Manual:**

```
Início: [📅 2026-05-15] [🕐 09:00]
Fim:    [📅 2026-05-15] [🕐 11:30]
Nota:   Desenvolvimento do backend
[Registrar tempo manual]
```

**Visualização:**

```
⏱️ 2h 30m | 15/05 09:00 até 11:30
   Desenvolvimento do backend
```

## 📈 Métricas e Estatísticas

### Cards de Resumo (Topo)

Após criar tasks, os cards mostram:

```
┌─────────────────────────────────────────────────┐
│ Total │ A fazer │ Em andamento │ Concluídas │ Tempo │
│  25   │   12    │      8       │     5      │ 42h   │
└─────────────────────────────────────────────────┘
```

### Timeline de Atividades

Todas as ações aparecem no histórico:

```
📋 Histórico detalhado

🔄 Status mudou de "A fazer" para "Em andamento"
   Task: Implementar endpoint de autenticação
   Projeto: Backend - API Gateway
   15/05/2026 09:15

⏱️ Tempo registrado: 2h 30m
   Task: Implementar endpoint de autenticação
   15/05/2026 11:45

📝 Nota adicionada
   Task: Implementar endpoint de autenticação
   15/05/2026 14:20
```

## 🎯 Boas Práticas

### ✅ DO - Faça

1. **Títulos Descritivos**
   - ✅ "Implementar autenticação JWT"
   - ❌ "Fazer API"

2. **Descrições Completas**
   - Inclua links relevantes
   - Liste subtarefas/checklist
   - Documente decisões técnicas

3. **Mantenha Atualizado**
   - Mude status conforme progride
   - Registre progresso regularmente
   - Adicione notas de contexto

4. **Use Prioridades Corretamente**
   - Não abuse de "Crítica"
   - Reavalie prioridades periodicamente

5. **Registre Tempo**
   - Use timer para tasks longas
   - Lance manualmente quando esquecer
   - Documente o que foi feito

### ❌ DON'T - Evite

1. **Títulos Vagos**
   - ❌ "Trabalhar no projeto"
   - ❌ "Reunião"
   - ❌ "Bug"

2. **Tasks Gigantes**
   - ❌ "Desenvolver sistema completo"
   - ✅ Quebre em múltiplas tasks

3. **Ignorar Descrições**
   - ❌ Deixar campos vazios
   - ❌ Não documentar contexto

4. **Esquecer de Fechar**
   - ❌ Tasks concluídas em "A fazer"
   - ❌ Acúmulo de tasks antigas

## 🚀 Workflows Sugeridos

### Workflow Diário

```mermaid
graph LR
    A[Manhã] --> B[Revisar tasks A fazer]
    B --> C[Priorizar 3-5 tasks]
    C --> D[Mudar para Em andamento]
    D --> E[Iniciar timer]
    E --> F[Trabalhar]
    F --> G[Registrar progresso]
    G --> H[Parar timer]
    H --> I[Marcar como Concluída]
    I --> J[Próxima task]
```

### Workflow Semanal

```
Segunda:
- Revisar tasks da semana anterior
- Planejar tasks da semana
- Definir prioridades

Sexta:
- Marcar tasks concluídas
- Registrar progresso em andamento
- Gerar relatório semanal
- Planejar próxima semana
```

## 💡 Dicas Avançadas

### Atalhos Visuais

- **Cor do projeto** - Identifique rapidamente o contexto
- **Badges de status** - Estado visual imediato
- **Prioridade** - Cores chamativas para urgência

### Organização

1. **Por Projeto**
   - Filtre por um projeto
   - Foque no contexto específico

2. **Por Urgência**
   - Filtre Alta + Crítica
   - Combine com status A fazer

3. **Por Timeline**
   - Use o histórico para review
   - Identifique padrões

### Relatórios

1. **Diários**
   - O que foi feito hoje
   - Quanto tempo levou

2. **Semanais**
   - Tasks completadas
   - Tempo por projeto
   - Blockers encontrados

3. **Mensais**
   - Métricas de produtividade
   - Análise de estimativas vs real

## 🔗 Próximos Passos

- [Controle de Tempo](time-tracking.md) - Timer e lançamentos manuais
- [Horas Trabalhadas](work-hours.md) - Visualização gráfica
- [Projetos](projects.md) - Gerenciar contextos
- [Relatórios](reports.md) - Gerar análises
