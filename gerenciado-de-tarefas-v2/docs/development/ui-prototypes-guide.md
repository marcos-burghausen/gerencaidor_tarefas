# Como usar os protótipos UI da V1

Guia prático para usar os protótipos HTML e design system na implementação da V2.

## Visão geral

A V1 possui protótipos completos que devem servir de **base visual** para toda implementação de UI na V2. Isso garante:

- Consistência visual desde o início
- Redução de tempo de desenvolvimento
- Design system já validado
- Acessibilidade embutida

## Passo a passo

### 1. Identificar o protótipo necessário

Localização: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/`

Protótipos disponíveis:

- **Autenticação**: `login_com_logo_desktop/`, `cadastro_com_logo_desktop/`
- **Páginas principais**: `dashboard_principal_pt/`, `projetos/`, `tasks/`
- **Formulários**: `nova_task/`, `novo_projeto/`
- **Funcionalidades**: `horas_trabalhadas_nova_timeline_pt/`, `relat_rios_avan_ados_insights_de_ia/`
- **Outros**: `administra_o_pt/`, `base de consulta/`, `apresentacao/`

### 2. Estudar o protótipo

Cada pasta contém:

- `code.html` - HTML completo e funcional
- `screen.png` - captura de tela visual
- alguns têm `DESIGN.md` - especificações detalhadas

### 3. Exemplo prático: Página de projetos

#### Protótipo da V1

Arquivo: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/projetos/projetos.html`

Características observadas:

- Dark theme com `#131313` de fundo
- Cards com `#2a2a2a` e borda sutil
- Grid responsivo com gaps consistentes
- Tipografia Inter com pesos definidos
- Cores de projeto como borda lateral dos cards
- Ícones Material Symbols
- Header com botão de ação primária

#### Implementação na V2 (atual)

Arquivo: `frontend/src/pages/ProjectsPage.tsx`

Status atual:

- ✅ Funcionalidade implementada (list + create)
- ⚠️ Visual básico, pode melhorar usando protótipo
- ⚠️ Falta estrutura de card mais elaborada
- ⚠️ Pode adicionar ícones e melhor layout

#### Como melhorar usando o protótipo

1. Abrir `projetos.html` e identificar estrutura do card
2. Ver classes Tailwind usadas
3. Adaptar para componente React com mesmas classes
4. Manter cores e espaçamento do protótipo

**Estrutura do card no protótipo**:

```html
<div
  class="rounded-lg border border-outline-variant bg-surface-container-high p-md"
>
  <div class="flex items-start justify-between">
    <!-- Cabeçalho do card -->
  </div>
  <div class="mt-sm text-body-md text-on-surface-variant">
    <!-- Descrição -->
  </div>
  <div class="mt-md flex items-center gap-sm">
    <!-- Footer com metadados -->
  </div>
</div>
```

**Adaptar para React**:

```tsx
interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-high p-md">
      <div className="flex items-start justify-between">
        <h3 className="text-title-lg text-on-surface">{project.name}</h3>
        {/* ... mais elementos */}
      </div>
      {/* ... resto da estrutura */}
    </div>
  );
}
```

### 4. Usar o design system

Arquivo de referência: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/tasks/DESIGN.md`

#### Extrair tokens de cor

```yaml
colors:
  surface: "#131313"
  surface-container-high: "#2a2a2a"
  primary: "#adc6ff"
  on-surface: "#e5e2e1"
  outline-variant: "#424754"
```

#### Configurar no Tailwind V2

Arquivo: `frontend/tailwind.config.ts`

```typescript
export default {
  theme: {
    extend: {
      colors: {
        surface: "#131313",
        "surface-container-high": "#2a2a2a",
        primary: "#adc6ff",
        "on-surface": "#e5e2e1",
        "outline-variant": "#424754",
        // ... mais cores
      },
    },
  },
};
```

#### Extrair tipografia

```yaml
typography:
  display:
    fontSize: 48px
    fontWeight: "700"
  title-lg:
    fontSize: 20px
    fontWeight: "600"
  body-md:
    fontSize: 14px
    fontWeight: "400"
```

#### Configurar no Tailwind V2

```typescript
export default {
  theme: {
    extend: {
      fontSize: {
        display: ["48px", { lineHeight: "56px", letterSpacing: "-0.02em" }],
        "title-lg": ["20px", { lineHeight: "28px" }],
        "body-md": ["14px", { lineHeight: "20px" }],
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
};
```

### 5. Checklist de implementação

Ao criar nova página usando protótipo:

- [ ] Localizar protótipo correspondente em `prototipo_ui/`
- [ ] Abrir `code.html` e `screen.png`
- [ ] Identificar componentes principais (header, cards, forms)
- [ ] Extrair classes Tailwind relevantes
- [ ] Criar componente React mantendo estrutura HTML
- [ ] Verificar tokens de cor no `DESIGN.md`
- [ ] Validar espaçamento (grid de 4px)
- [ ] Testar responsividade (mobile/desktop)
- [ ] Verificar contraste de cores (WCAG 2.1)
- [ ] Adicionar interatividade (hover, focus states)

### 6. Componentes comuns

#### Botão primário

Do protótipo:

```html
<button class="rounded bg-primary px-md py-sm text-label-md text-on-primary">
  Criar Projeto
</button>
```

Para React:

```tsx
export function PrimaryButton({ children, onClick }: ButtonProps) {
  return (
    <button
      className="rounded bg-primary px-md py-sm text-label-md text-on-primary hover:opacity-90 transition-opacity"
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

#### Input com label

Do protótipo:

```html
<div class="space-y-xs">
  <label class="text-label-md text-on-surface">Nome do projeto</label>
  <input
    type="text"
    class="w-full rounded bg-surface border border-outline-variant px-md py-sm text-body-md text-on-surface"
  />
</div>
```

Para React:

```tsx
export function TextField({ label, value, onChange }: TextFieldProps) {
  return (
    <div className="space-y-xs">
      <label className="text-label-md text-on-surface">{label}</label>
      <input
        type="text"
        value={value}
        onChange={onChange}
        className="w-full rounded bg-surface border border-outline-variant px-md py-sm text-body-md text-on-surface focus:border-primary focus:outline-none"
      />
    </div>
  );
}
```

### 7. Dicas importantes

**Preservar visual**:

- Manter classes Tailwind do protótipo
- Não alterar cores sem verificar DESIGN.md
- Respeitar espaçamento (md, lg, sm)

**Adaptar para React**:

- Converter `class` para `className`
- Adicionar props para dados dinâmicos
- Preservar estrutura HTML

**Acessibilidade**:

- Manter atributos ARIA do protótipo
- Verificar contraste (WCAG 2.1)
- Adicionar estados de foco visíveis

**Performance**:

- Extrair componentes repetidos
- Lazy load de imagens
- Memoizar componentes pesados

## Recursos adicionais

- **Skill de referência**: `.github/skills/v2-ui-prototypes/SKILL.md`
- **Design tokens completo**: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/tasks/DESIGN.md`
- **Documentação do Tailwind**: https://tailwindcss.com/docs

## Próximas melhorias sugeridas

1. Extrair design tokens para arquivo central `frontend/src/theme/tokens.ts`
2. Criar biblioteca de componentes base em `frontend/src/components/ui/`
3. Setup Storybook para documentar componentes
4. Testes visuais com capturas dos protótipos como baseline
5. Migrar todas páginas existentes para seguir protótipos

## Suporte

Para dúvidas sobre uso dos protótipos, consultar:

- Esta documentação
- Skill `v2-ui-prototypes`
- Exemplos nos `code.html` da V1
