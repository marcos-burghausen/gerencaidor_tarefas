# Prompt para IA - Protótipo Frontend Task History Hub V2

## 🎨 FERRAMENTAS RECOMENDADAS

### Opção 1: v0.dev (Melhor - Recomendado) ⭐⭐⭐

- **Link:** https://v0.dev
- **Por que:** Gera código React + Tailwind direto
- **Grátis:** Sim (com limites)
- **Output:** Código pronto para usar

### Opção 2: Figma + Plugin IA

- **Link:** https://www.figma.com
- **Plugins:** Builder.io, Anima, Locofy
- **Por que:** Design mais refinado
- **Grátis:** Sim (Figma free tier)

### Opção 3: Galileo AI

- **Link:** https://www.usegalileo.ai
- **Por que:** Protótipos rápidos
- **Grátis:** Trial

### Opção 4: Uizard

- **Link:** https://uizard.io
- **Por que:** Interface simples
- **Grátis:** Plano gratuito

---

## 📋 PROMPT PARA v0.dev (COPIE E COLE)

```
Crie um design system completo para uma aplicação web de gerenciamento de tarefas e controle de tempo chamada "Task History Hub". Use React + TypeScript + Tailwind CSS.

## Requisitos Gerais

### Tema e Estilo
- Dark theme como padrão (fundo #1a1a1a, cards #2a2a2a)
- Cores de destaque: Azul #3b82f6 (primário), Roxo #8b5cf6 (secundário), Verde #10b981 (sucesso)
- Tipografia moderna e legível (Inter ou similar)
- Espaçamento consistente (4px, 8px, 16px, 24px, 32px)
- Cantos arredondados suaves (8px para cards, 4px para inputs)
- Sombras sutis para profundidade
- Animações smooth (transitions de 200-300ms)

### Layout Principal
- Sidebar esquerda fixa (250px width)
- Header top fixo (64px height)
- Área de conteúdo responsiva
- Footer com informações do usuário

---

## 🏠 PÁGINA 1: Login/Register

### Login Screen
Componente: `LoginPage`

```

Layout:
┌────────────────────────────────────────┐
│ [LOGO] Task History Hub │
│ │
│ ┌─────────────────────────┐ │
│ │ Bem-vindo de volta │ │
│ │ │ │
│ │ Email │ │
│ │ [_________________] │ │
│ │ │ │
│ │ Senha │ │
│ │ [_________________] │ │
│ │ │ │
│ │ [✓] Lembrar-me │ │
│ │ │ │
│ │ [ Entrar ] [full] │ │
│ │ │ │
│ │ Esqueceu a senha? │ │
│ │ │ │
│ │ Não tem conta? Cadastre│ │
│ └─────────────────────────┘ │
└────────────────────────────────────────┘

Elementos:

- Campo email (email validation)
- Campo senha (show/hide password icon)
- Checkbox "Lembrar-me"
- Botão "Entrar" (azul, full width)
- Link "Esqueceu a senha?"
- Link "Cadastre-se"
- Logo centralizado no topo
- Background gradient sutil

```

### Register Screen
Similar ao login mas com:
- Nome completo
- Username
- Email
- Senha (com strength indicator)
- Confirmar senha
- Checkbox "Aceito os termos"
- Botão "Criar conta"

---

## 📊 PÁGINA 2: Dashboard Principal

### Layout Geral
```

┌─────────┬──────────────────────────────────────┐
│ SIDEBAR │ HEADER │
│ ├──────────────────────────────────────┤
│ [Home] │ 📈 CARDS DE RESUMO (4 cards) │
│ [Tasks] │ ┌──────┬──────┬──────┬──────┐ │
│ [Proj] │ │Total │A fazer│Andamento│Done│ │
│ [Hours] │ │ 25 │ 12 │ 8 │ 5 │ │
│ [Ref] │ └──────┴──────┴──────┴──────┘ │
│ [Report]│ │
│ │ 🔍 FILTROS │
│ ─── │ [Buscar...] [Status▼] [Prior▼] [...│
│ │ │
│ [User] │ 📋 LISTA DE TASKS │
│ [Sair] │ ┌─────────────────────────────────┐ │
│ │ │ 🟦 Backend - API │ │
│ │ │ Implementar autenticação JWT │ │
│ │ │ [Em andamento] [Alta] [▼] │ │
│ │ └─────────────────────────────────┘ │
│ │ ┌─────────────────────────────────┐ │
│ │ │ ...mais tasks... │ │
│ │ └─────────────────────────────────┘ │
└─────────┴──────────────────────────────────────┘

```

### Componentes Necessários

#### 1. Sidebar
- Logo no topo
- Menu items com ícones:
  * 🏠 Home
  * ✓ Tasks
  * 📁 Projetos
  * ⏱️ Horas Trabalhadas
  * 📚 Base de Consulta
  * 📊 Relatórios
- Avatar do usuário no bottom
- Botão de logout

#### 2. Header
- Timer global (se ativo)
- Notificações (badge counter)
- Search global
- Avatar + dropdown menu

#### 3. Dashboard Cards (Metrics)
4 cards horizontais mostrando:
- Total de tasks
- A fazer (azul)
- Em andamento (amarelo)
- Concluídas (verde)
- Tempo total trabalhado

Cada card:
- Número grande
- Label
- Ícone relacionado
- Cor de destaque

#### 4. Filtros
- Search input com ícone 🔍
- Dropdown "Status" (multi-select)
- Dropdown "Prioridade" (multi-select)
- Dropdown "Projeto" (multi-select)
- Botão "Limpar filtros"

#### 5. Task Card (Collapsed)
```

┌─────────────────────────────────────────────────┐
│ 🟦 Backend - API Gateway │
│ Implementar autenticação JWT │
│ [Em andamento] [Alta] [▶] │
└─────────────────────────────────────────────────┘

```

Elementos:
- Pill colorido (cor do projeto)
- Nome do projeto (cinza, pequeno)
- Título da task (branco, bold)
- Badge de status (azul/amarelo/verde)
- Badge de prioridade (cor conforme nível)
- Ícone expand/collapse

#### 6. Task Card (Expanded)
Quando clicado, expande mostrando:
- Descrição completa
- Campos editáveis inline:
  * Título (input)
  * Status (select)
  * Prioridade (select)
  * Prazo (date picker)
  * Projeto (select)
  * Atribuído a (user select)
- Seção "Progresso" (lista + add button)
- Seção "Tempo" (timer + time entries)
- Seção "Notas" (lista + add button)
- Botão "Salvar alterações"

---

## ⏱️ PÁGINA 3: Horas Trabalhadas

### Layout
```

┌──────────────────────────────────────────────────┐
│ Horas Trabalhadas │
├──────────────────────────────────────────────────┤
│ │
│ Data: [📅 2026-05-15] [Hoje] │
│ │
│ Gráfico de 24 horas: │
│ ┌──────────────────────────────────────────────┐ │
│ │ ▓▓░░░░░░████████░░████████░░░░░░░░░░ │ │
│ │ 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16... │ │
│ └──────────────────────────────────────────────┘ │
│ │
│ Legenda: │
│ ▓ Trabalhado ░ Não trabalhado │
│ │
│ Total do dia: 8h 30m │
└──────────────────────────────────────────────────┘

```

Componentes:
- Date picker
- Botão "Hoje" (quick access)
- Barra horizontal de 24 segmentos
- Cada segmento representa 1 hora
- Cores:
  * Verde (#10b981) = hora trabalhada
  * Gradiente = parcialmente trabalhada
  * Cinza transparente = não trabalhada
- Labels 0-23 abaixo da barra
- Tooltip ao hover mostrando minutos exatos
- Card de resumo com total de horas

---

## 📁 PÁGINA 4: Projetos

### Layout Grid
```

┌─────────────┬─────────────┬─────────────┐
│ 🟦 Backend │ 🟪 Frontend │ 🟧 DevOps │
│ API Gateway │ Dashboard │ Infra │
│ │ │ │
│ 15 tasks │ 8 tasks │ 3 tasks │
│ 28h │ 12h │ 5h │
│ [Ver mais] │ [Ver mais] │ [Ver mais] │
└─────────────┴─────────────┴─────────────┘

```

Cada card de projeto:
- Círculo colorido (cor do projeto)
- Nome do projeto
- Descrição (truncada)
- Métricas: tasks, horas
- Botão "Ver mais"
- Hover effect

Botão "+ Novo Projeto" (top right)

---

## ⏰ COMPONENTE: Timer Widget

### Timer Inativo
```

┌─────────────────────────────┐
│ ⏱️ Iniciar timer │
│ [Selecionar task ▼] │
│ [▶ Iniciar] │
└─────────────────────────────┘

```

### Timer Ativo
```

┌─────────────────────────────┐
│ ⏱️ 02:34:18 ⏸ │
│ Implementar JWT auth │
│ Backend - API Gateway │
│ [⏹ Parar] [+ Nota] │
└─────────────────────────────┘

````

Posição: Fixed no canto inferior direito (como floating action button)

---

## 🎨 COMPONENTES REUTILIZÁVEIS

### Button Variants
```tsx
// Primary
<Button variant="primary">Salvar</Button>

// Secondary
<Button variant="secondary">Cancelar</Button>

// Danger
<Button variant="danger">Excluir</Button>

// Ghost
<Button variant="ghost">Ver mais</Button>
````

### Input Fields

- Text input
- Email input
- Password input (com show/hide)
- Textarea
- Date picker
- Select (single e multi)
- Checkbox
- Radio buttons

### Cards

- Basic card (padding, shadow, rounded)
- Task card (com expand)
- Project card
- Metric card (dashboard)

### Modals

- Modal básico (overlay + close)
- Confirmation modal
- Form modal

### Badges

- Status badge (todo, in_progress, done)
- Priority badge (low, medium, high, critical)
- Tag badge (custom)

### Dropdowns

- Menu dropdown
- Filter dropdown (multi-select)
- User dropdown

---

## 📱 RESPONSIVIDADE

### Breakpoints

- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Adaptações Mobile

- Sidebar vira bottom navigation
- Cards em coluna única
- Filtros em drawer/modal
- Timer fixo no bottom
- Font sizes menores
- Touch targets maiores (min 44px)

---

## 🎯 ESTADOS E INTERAÇÕES

### Loading States

- Skeleton loaders para cards
- Spinner para botões
- Progress bar para operações longas

### Empty States

- "Nenhuma task encontrada" (com ilustração)
- "Crie seu primeiro projeto"
- "Nenhum resultado para os filtros"

### Error States

- Toast notifications para erros
- Inline validation errors
- Error boundary com retry

### Success States

- Toast de sucesso
- Check animation
- Confirmation feedback

---

## 🎨 PALETA DE CORES COMPLETA

```css
/* Backgrounds */
--bg-primary: #1a1a1a;
--bg-secondary: #2a2a2a;
--bg-tertiary: #3a3a3a;

/* Text */
--text-primary: #ffffff;
--text-secondary: #b4b4b4;
--text-muted: #6b6b6b;

/* Borders */
--border-primary: #3a3a3a;
--border-secondary: #4a4a4a;

/* Brand Colors */
--primary: #3b82f6; /* Blue */
--primary-hover: #2563eb;
--secondary: #8b5cf6; /* Purple */
--secondary-hover: #7c3aed;
--success: #10b981; /* Green */
--warning: #f59e0b; /* Orange */
--danger: #ef4444; /* Red */

/* Status Colors */
--status-todo: #3b82f6;
--status-progress: #f59e0b;
--status-done: #10b981;

/* Priority Colors */
--priority-low: #6b7280;
--priority-medium: #f59e0b;
--priority-high: #f97316;
--priority-critical: #ef4444;
```

---

## ✅ CHECKLIST DO QUE GERAR

Gere os seguintes componentes em ordem:

1. ✅ Design System base (cores, tipografia, spacing)
2. ✅ Componentes básicos (Button, Input, Card, Badge)
3. ✅ Login/Register pages
4. ✅ Dashboard layout (Sidebar + Header + Content)
5. ✅ Task cards (collapsed e expanded)
6. ✅ Filtros e search
7. ✅ Timer widget
8. ✅ Work hours chart
9. ✅ Project cards
10. ✅ Modals e Dropdowns
11. ✅ Empty states
12. ✅ Loading states
13. ✅ Mobile responsive variants

---

## 💡 INSPIRAÇÃO DE DESIGN

Referências de apps similares:

- Linear.app (simplicidade e dark theme)
- Notion (flexibility e clean design)
- Todoist (task management UX)
- Toggl Track (timer interface)
- Trello (card-based layout)

---

## 🚀 PRÓXIMO PASSO

Após gerar o design:

1. Exporte código React + Tailwind
2. Integre com backend FastAPI
3. Adicione React Query para data fetching
4. Implemente autenticação
5. Adicione WebSocket para real-time updates

```

---

## 📋 COMO USAR ESTE PROMPT

### No v0.dev:
1. Acesse https://v0.dev
2. Cole o prompt acima (pode dividir em partes)
3. Peça para gerar componente por componente
4. Refine iterativamente
5. Exporte código gerado

### Dicas de Uso:
- Comece pelos componentes básicos (Button, Input, Card)
- Depois faça layouts (Sidebar, Header)
- Por último, páginas completas
- Peça variações se não gostar do primeiro resultado
- Sempre especifique: "Use React + TypeScript + Tailwind CSS"

### Exemplo de Iteração:
```

"Gere o componente Button com variants primary, secondary, danger e ghost.
Use Tailwind CSS.
Inclua states: hover, active, disabled, loading."

```

---

**Boa sorte com o design! 🎨**
```
