---
name: v2-ui-prototypes
description: "Use when implementing or improving UI pages in V2, creating new components, or needing visual reference. Keywords: criar pagina, nova tela, componente visual, design system, prototipo, UI reference, layout, implementar interface. This skill provides access to complete UI prototypes with HTML code and design tokens from the V1 documentation."
---

# V2 UI Prototypes Reference

Use esta skill ao criar ou melhorar páginas e componentes visuais da V2.

## Contexto importante

A V1 possui uma pasta completa de protótipos UI que **deve ser a base visual** para implementação de páginas na V2. Não criar interfaces do zero quando existe protótipo pronto.

## Localização dos protótipos

Base: `/pioneira/docker/My/gitlab/gerenciador-de-tarefas/gerenciador_de_tarefas/docs/migration/prototipo_ui/`

### Estrutura disponível

Cada pasta contém:

- `code.html` - código HTML completo e funcional da página
- `screen.png` - captura de tela visual
- alguns têm `DESIGN.md` com detalhes adicionais

### Protótipos disponíveis por módulo

**Autenticação**

- `login_com_logo_desktop/` - tela de login completa
- `cadastro_com_logo_desktop/` - tela de cadastro
- `apresentacao/` - landing page e apresentação

**Área autenticada**

- `dashboard_principal_pt/` - dashboard principal
- `projetos/projetos.html` - listagem e gestão de projetos
- `tasks/` - visualização e gestão de tasks (com DESIGN.md detalhado)
- `nova_task/` - formulário de criação de task
- `novo_projeto/` - formulário de criação de projeto

**Funcionalidades específicas**

- `horas_trabalhadas_nova_timeline_pt/` - timeline de horas trabalhadas
- `base de consulta/` - área de conhecimento/referências
- `administra_o_pt/` - área administrativa
- `relat_rios_avan_ados_insights_de_ia/` - relatórios e analytics

**Assets**

- `task_history_hub_logo/` - logo oficial da aplicação

## Design System completo

**Localização**: `/pioneira/docker/My/gitlab/gerenciador-de-tarefas/gerenciador_de_tarefas/docs/migration/prototipo_ui/tasks/DESIGN.md`

Este arquivo contém em formato YAML:

- Paleta de cores completa (dark theme)
- Tipografia (Inter font, todos os pesos e tamanhos)
- Espaçamento (grid de 4px)
- Bordas e formas
- Elevação e profundidade
- Especificações de componentes

### Características do design

- **Tema**: Corporate/Modern dark theme
- **Cores principais**:
  - Surface: `#131313` (fundo)
  - Container: `#2a2a2a` (cards)
  - Primary: `#adc6ff` (azul)
  - Secondary: `#d0bcff` (roxo)
- **Fonte**: Inter exclusivamente
- **Grid**: 4px baseline, 12 colunas fluid

## Fluxo recomendado de implementação

### 1. Antes de criar uma página nova

1. Ler este documento
2. Identificar o protótipo correspondente na pasta
3. Abrir o `code.html` do protótipo
4. Extrair a estrutura HTML e classes Tailwind

### 2. Durante implementação

1. Converter HTML em componente React/TypeScript
2. Manter classes Tailwind existentes
3. Adaptar para props e estado quando necessário
4. Preservar a estrutura visual e espaçamento

### 3. Para componentes reutilizáveis

1. Consultar `tasks/DESIGN.md` para tokens
2. Criar componente base em `frontend/src/components/ui/`
3. Usar design tokens do DESIGN.md
4. Testar dark theme

## Exemplo prático: Projetos

Para implementar a página de projetos da V2:

1. Ler: `/pioneira/docker/My/gitlab/gerenciador-de-tarefas/gerenciador_de_tarefas/docs/migration/prototipo_ui/projetos/projetos.html`
2. Extrair estrutura do card de projeto
3. Ver imagem: `projetos/Captura de tela 2026-05-16 012328.png`
4. Adaptar para React com props dinâmicos

## Regras importantes

❌ **NÃO FAZER**:

- Criar interface do zero sem consultar protótipos
- Ignorar design tokens do DESIGN.md
- Mudar cores ou espaçamento sem motivo
- Usar fontes diferentes de Inter

✅ **FAZER**:

- Sempre consultar protótipo antes de implementar
- Manter consistência visual com protótipos
- Adaptar HTML para componentes React mantendo classes
- Preservar acessibilidade (contraste, WCAG 2.1)
- Documentar componentes criados

## Comandos úteis

### Ver protótipo específico

```bash
# Abrir HTML no navegador para visualizar
open /pioneira/docker/My/gitlab/gerenciador-de-tarefas/gerenciador_de_tarefas/docs/migration/prototipo_ui/projetos/projetos.html
```

### Extrair design tokens

```bash
# Ler design system completo
cat /pioneira/docker/My/gitlab/gerenciador-de-tarefas/gerenciador_de_tarefas/docs/migration/prototipo_ui/tasks/DESIGN.md
```

### Listar todos protótipos disponíveis

```bash
ls -la /pioneira/docker/My/gitlab/gerenciador-de-tarefas/gerenciador_de_tarefas/docs/migration/prototipo_ui/
```

## Integração com documentação

Para adicionar novos protótipos no futuro:

1. Criar pasta em `prototipo_ui/`
2. Adicionar `code.html` e `screen.png`
3. Opcional: criar `DESIGN.md` se houver especificidades
4. Referenciar neste documento

## Casos de uso comuns

### Criar nova página de domínio

1. Identificar protótipo correspondente (tasks, projetos, etc)
2. Ler HTML completo
3. Criar arquivo em `frontend/src/pages/`
4. Converter estrutura para TSX
5. Integrar com API da V2

### Criar componente UI reutilizável

1. Consultar `tasks/DESIGN.md` para especificações
2. Ver exemplos em vários `code.html`
3. Criar em `frontend/src/components/ui/`
4. Exportar props tipadas
5. Adicionar em Storybook (futuro)

### Melhorar página existente

1. Comparar implementação atual com protótipo
2. Identificar divergências visuais
3. Ajustar classes Tailwind para match
4. Manter funcionalidade existente

## Observações técnicas

- **Tailwind**: Os protótipos usam Tailwind CDN. Na V2, usar `tailwind.config.ts` com mesmos tokens
- **Responsividade**: Protótipos incluem breakpoints mobile/desktop
- **Acessibilidade**: Cores têm contraste validado WCAG 2.1
- **Performance**: HTML é otimizado, manter estrutura simples

## Recursos relacionados

- Documentação de migração V1: `docs/migration/12-COMPONENTS.md`
- Frontend setup V2: `docs/development/standards.md`
- Design prompt completo: `docs/migration/PROMPT_DESIGN_FRONTEND.md`

## Próximos passos sugeridos

Ao usar esta skill, considerar:

1. Extrair design tokens para `frontend/src/theme/tokens.ts`
2. Criar biblioteca de componentes base
3. Setup Storybook para documentar componentes
4. Testes visuais com capturas dos protótipos como baseline
