# Projetos

Projetos são contextos que agrupam tasks relacionadas.

## 🎯 O que é um Projeto?

Um projeto representa:

- 📁 Contexto de trabalho
- 🎨 Identificação visual (cor)
- 📊 Agrupamento de tasks
- 📈 Métricas consolidadas

## ➕ Criando um Projeto

### Formulário

**Campos:**

| Campo     | Tipo         | Obrigatório | Descrição            |
| --------- | ------------ | ----------- | -------------------- |
| Nome      | Texto        | ✅          | Nome do projeto      |
| Descrição | Textarea     | ❌          | Escopo ou objetivo   |
| Cor       | Color picker | ✅          | Cor de identificação |

### Exemplo

```
Nome: Backend - API Gateway
Descrição: Desenvolvimento da API REST principal
Cor: #3b82f6 (azul)
```

## 🎨 Cores

A cor do projeto:

- Aparece como pill nos cards de task
- Identifica visualmente o contexto
- Ajuda na organização visual

### Sugestões de Cores

| Projeto      | Cor        | Hex     |
| ------------ | ---------- | ------- |
| Backend      | 🔵 Azul    | #3b82f6 |
| Frontend     | 🟣 Roxo    | #8b5cf6 |
| DevOps       | 🟠 Laranja | #f59e0b |
| QA/Testes    | 🟢 Verde   | #10b981 |
| Documentação | 🟡 Amarelo | #fbbf24 |

## 📊 Visualização

### Lista de Projetos

Na seção "Contextos ativos":

```
┌──────────────────────────────────┐
│ 🔵 Backend - API Gateway         │
│ Desenvolvimento da API REST...   │
│ Criado em 15/05/2026            │
└──────────────────────────────────┘
```

## 🔗 Vinculando Tasks

Ao criar ou editar uma task:

1. Selecione o projeto no dropdown
2. A task recebe a cor do projeto
3. Aparece nos filtros de projeto

## 🎯 Boas Práticas

### ✅ DO

- Use nomes descritivos
- Documente o escopo
- Escolha cores distintas
- Mantenha projetos atualizados

### ❌ DON'T

- Nomes genéricos ("Projeto 1")
- Cores muito similares
- Projetos sem tasks
- Acúmulo de projetos inativos

## 📈 Métricas

Veja estatísticas por projeto:

- Total de tasks
- Tasks por status
- Tempo total trabalhado
- Taxa de conclusão

(Acesse via relatórios)

## 🔗 Relacionamentos

```
Projeto
  ↓
  └─ Tasks (1:N)
       ↓
       ├─ Time Entries (1:N)
       ├─ Progress Entries (1:N)
       └─ Notes (1:N)
```
