# Projetos

Sistema completo de gerenciamento de projetos para organizar tarefas.

## Funcionalidades implementadas

### ✅ Listagem de projetos

- Visualização em grid responsivo (1/2/3 colunas)
- Cards elevados com informações do projeto
- Ícone colorido por projeto
- Data de criação
- Estado vazio elegante quando não há projetos

### ✅ Criação de projeto

- Formulário colapsável
- Campos:
  - Nome (obrigatório, único por usuário)
  - Descrição (opcional)
  - Cor (color picker)
- Validação de duplicados
- Feedback de erro/sucesso

### ✅ Edição de projeto

- Modal de edição
- Atualização de nome, descrição e cor
- Validação de nome duplicado
- Preservação de dados não alterados

### ✅ Exclusão de projeto

- Modal de confirmação
- Aviso sobre ação irreversível
- Exclusão em cascata (preparado para tasks futuras)

## API Endpoints

### `GET /api/v1/projects`

Lista todos os projetos do usuário autenticado.

**Response:**

```json
[
  {
    "id": 1,
    "owner_id": 1,
    "name": "Projeto Inicial",
    "description": "Primeiro projeto da V2",
    "color": "#adc6ff",
    "created_at": "2026-05-19T10:00:00",
    "updated_at": "2026-05-19T10:00:00"
  }
]
```

### `POST /api/v1/projects`

Cria um novo projeto.

**Request:**

```json
{
  "name": "Novo Projeto",
  "description": "Descrição do projeto",
  "color": "#4edea3"
}
```

**Response:** 201 Created + objeto do projeto

**Erros:**

- 400: Nome já existe
- 401: Não autenticado

### `GET /api/v1/projects/{id}`

Obtém detalhes de um projeto específico.

**Response:** 200 OK + objeto do projeto

**Erros:**

- 404: Projeto não encontrado ou não pertence ao usuário

### `PUT /api/v1/projects/{id}`

Atualiza um projeto existente.

**Request:**

```json
{
  "name": "Nome Atualizado",
  "description": "Nova descrição",
  "color": "#ffb4ab"
}
```

Todos os campos são opcionais. Apenas campos enviados serão atualizados.

**Response:** 200 OK + objeto do projeto atualizado

**Erros:**

- 400: Nome já existe (se alterado)
- 404: Projeto não encontrado

### `DELETE /api/v1/projects/{id}`

Exclui um projeto.

**Response:** 204 No Content

**Erros:**

- 404: Projeto não encontrado

## Modelo de dados

### Project (backend/app/models/project.py)

```python
class Project(Base):
    __tablename__ = "projects"

    id: int
    owner_id: int  # FK para users.id
    name: str  # Único por usuário
    description: str
    color: str  # Hex color
    created_at: datetime
    updated_at: datetime
```

### Constraints

- `name` deve ser único por `owner_id`
- `owner_id` tem FK CASCADE para `users.id`

## Interface do usuário

### Componentes utilizados

- **Card**: Container para cada projeto
- **Modal**: Edição e confirmação de exclusão
- **Button**: Ações primárias/secundárias
- **TextField**: Inputs de texto

### Design

- Dark theme com cores do design system V1
- Hover effects nos cards
- Menu de ações (3 pontos) aparece no hover
- Ícones Material Symbols
- Animações suaves (transitions)

### Estados

- **Loading**: Spinner animado
- **Error**: Mensagem de erro com ícone
- **Empty**: Estado vazio com ilustração
- **Success**: Atualização otimista com React Query

## Validações

### Backend

- Nome não vazio
- Nome único por usuário
- Projeto pertence ao usuário (segurança)
- Color format (hex)

### Frontend

- Nome obrigatório
- Feedback visual de erros
- Desabilita botões durante requisições
- Fecha modais após sucesso

## Próximas melhorias

- [ ] Filtro e busca de projetos
- [ ] Ordenação customizada
- [ ] Arquivar projetos
- [ ] Estatísticas por projeto
- [ ] Compartilhamento de projetos
- [ ] Tags/categorias

## Referências

- Protótipo UI: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/projetos/`
- Skill de protótipos: `.github/skills/v2-ui-prototypes/SKILL.md`
