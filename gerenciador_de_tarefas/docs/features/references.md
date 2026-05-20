# Base de Consulta

Sistema de documentação e referências para armazenar conhecimento.

## 📚 O que é?

A Base de Consulta é um espaço para:

- 📝 Documentar processos
- 💻 Guardar snippets de código
- 🔗 Salvar links úteis
- 💡 Registrar decisões técnicas
- 📚 Criar tutoriais internos

## ✏️ Editor Rico

### Quill.js

Editor WYSIWYG completo:

```
┌────────────────────────────────┐
│ B I U S | H1 H2 | [] {} | 🔗    │
├────────────────────────────────┤
│                                │
│ Digite seu conteúdo aqui...   │
│                                │
└────────────────────────────────┘
```

### Formatação Disponível

| Recurso     | Atalho | Descrição                      |
| ----------- | ------ | ------------------------------ |
| **Negrito** | Ctrl+B | Texto em negrito               |
| _Itálico_   | Ctrl+I | Texto em itálico               |
| Sublinhado  | Ctrl+U | Texto sublinhado               |
| H1/H2/H3    | -      | Títulos                        |
| Lista       | -      | Listas ordenadas/não ordenadas |
| Link        | -      | Hyperlinks                     |
| Citação     | -      | Blockquotes                    |
| Código      | -      | Code blocks                    |

## 💻 Syntax Highlighting

### Blocos de Código

Usa **Highlight.js** para colorir código:

```javascript
function exemplo() {
  console.log("Código colorido!");
}
```

### Linguagens Suportadas

- JavaScript / TypeScript
- Python
- Java / C# / C++
- HTML / CSS
- SQL
- Bash / Shell
- JSON / YAML
- E muitas outras

## 🗂️ Categorias

### Organização

Referências podem ser categorizadas:

- 💻 Código
- 📚 Documentação
- 🔗 Links
- 💡 Ideias
- 🎯 Processos
- ⚙️ Configurações

### Filtragem

Filtre por categoria:

```
Categorias ▼
☐ Código
☐ Documentação
☐ Links
```

## ⭐ Favoritos

Marque referências importantes:

```
⭐ Como fazer deploy
⭐ Guia de estilo do código
☆ Link para API externa
```

## 🔍 Busca Full-Text

### Campo de Busca

Procure em:

- Título
- Conteúdo
- Tags
- Categoria

### Exemplos

```
Busca: "docker"

Resultados:
• Como fazer build de imagens Docker
• Docker Compose para desenvolvimento
• Troubleshooting Docker comum
```

## 📄 Estrutura de Referência

### Campos

| Campo     | Tipo       | Obrigatório |
| --------- | ---------- | ----------- |
| Título    | Texto      | ✅          |
| Conteúdo  | Rich Text  | ✅          |
| Categoria | Select     | ❌          |
| Tags      | Multi-text | ❌          |
| Favorito  | Boolean    | ❌          |

### Exemplo

````
Título: Como fazer deploy da API

Categoria: Processos

Tags: deploy, ci/cd, produção

Conteúdo:

## Pré-requisitos
- Docker instalado
- Acesso ao servidor

## Passos
1. Build da imagem
2. Push para registry
3. Deploy no servidor

```bash
docker build -t api:v1.0 .
docker push registry.com/api:v1.0
````

Favorito: ⭐

```

## 💡 Casos de Uso

### 1. Onboarding

Crie tutoriais para novos membros:

- Como configurar ambiente
- Arquitetura do projeto
- Fluxo de desenvolvimento
- Padrões de código

### 2. Decisões Técnicas

Documente RFCs e ADRs:

```

Título: RFC-001: Migração para PostgreSQL

Contexto: SQLite limitado para múltiplos usuários

Decisão: Migrar para PostgreSQL

Razões:

- Melhor concorrência
- Suporte a JSON
- Replicação nativa

````

### 3. Snippets de Código

Guarde trechos reutilizáveis:

```javascript
// Validação de email
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Formatação de moeda
const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};
````

### 4. Links Úteis

Centralize referências externas:

- Documentação de APIs
- Tutoriais importantes
- Ferramentas úteis
- Stack Overflow favorites

## 🎯 Boas Práticas

### ✅ DO

1. **Títulos descritivos**
   - ✅ "Como configurar SSL no NGINX"
   - ❌ "Configuração"

2. **Organize com categorias**
   - Use categorias consistentes
   - Não crie muitas categorias

3. **Use tags**
   - Facilita busca
   - Conecta conteúdos relacionados

4. **Mantenha atualizado**
   - Revise periodicamente
   - Delete conteúdo obsoleto

### ❌ DON'T

1. **Não duplique**
   - Busque antes de criar
   - Atualize existente se necessário

2. **Não deixe genérico**
   - Seja específico
   - Inclua exemplos

3. **Não esqueça o contexto**
   - Por que?
   - Quando usar?
   - Limitações?

## 🔗 Relacionamentos

### Com Tasks

Vincule referências a tasks:

```
Task: Implementar autenticação
Referência: 🔗 Como implementar JWT
```

### Com Projetos

Documentação específica:

```
Projeto: Backend API
Referências:
- Arquitetura da API
- Guia de contribuição
- Processo de deploy
```

## 🔗 Próximos Passos

- [Tasks](tasks.md) - Vincule referências a tasks
- [Projetos](projects.md) - Organize por projeto
