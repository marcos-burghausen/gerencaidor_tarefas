## Protótipo UI — Visão Geral

Esta pasta contém protótipos visuais e assets criados a partir do prompt para o front-end.

Arquivos relevantes:

- `tasks/DESIGN.md` — tokens de design, cores, tipografia e componentes.
- imagens e HTML interativos em várias subpastas (por exemplo `dashboard_principal_pt`, `novo_projeto`, `login_com_logo_desktop`, `horas_trabalhadas_nova_timeline_pt`).

Objetivo desta página: centralizar informações do protótipo, indicar o que incorporar no produto e passos práticos para desenvolvedores.

Recomendações rápidas

- Extrair tokens de design (`DESIGN.md`) para um arquivo `design-tokens.yml` ou `theme.ts` para uso no frontend (Tailwind/Theme provider).
- Criar uma Storybook mínima que importe os componentes visuais (Botões, TaskCard, TimerWidget) e use os tokens.
- Converter exemplos HTML em componentes React dentro de `frontend/src/components/ui/` e adicionar testes visuais simples (Vitest + Testing Library).
- Adicionar capturas de tela (`screen.png`) como ilustrações nesta página para referência rápida.
- Verificar contraste e acessibilidade (WCAG 2.1) — ajustar cores sem afetar a estética escura quando necessário.

Passos sugeridos (prioridade alta → baixa)

1. Extrair design tokens e colocá-los em `frontend/src/theme/`.
2. Criar `frontend/.storybook` e adicionar stories para `Button`, `TaskCard`, `TimerWidget`.
3. Mover HTML de exemplo para componentes React, com prop-driven API e testes.
4. Registrar componentes essenciais no guia `docs/migration/12-COMPONENTS.md` (ex.: exemplos e snippet de uso).
5. Exportar as imagens finais e adicionar ao fluxo de documentação (ex.: exemplos de UI em `docs/migration/prototipo_ui/`).

Como usar daqui

- Desenvolvedores: seguir os passos 1–3 para transformar protótipo em código reusável.
- Designers: atualizar `tasks/DESIGN.md` com tokens finais e variações responsivas.
- Documentação: já adicionei link à navegação do MkDocs; esta página serve como índice.

Links rápidos

- Design tokens: `tasks/DESIGN.md`
- Versões de tela: veja as pastas em `prototipo_ui/` (imagens e `code.html`).

Se quiser, posso: gerar automaticamente um `design-tokens.json` a partir do YAML em `DESIGN.md`, criar o esqueleto do Storybook ou migrar um dos exemplos HTML para um componente React de exemplo.
