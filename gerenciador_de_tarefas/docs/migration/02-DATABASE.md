# Guia 02: PostgreSQL - Schema e Migrations (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

1. Desenhar schema completo do PostgreSQL
2. Configurar Alembic para migrations
3. Criar models SQLAlchemy
4. Executar primeira migration
5. Popular banco com dados de teste
6. Testar relacionamentos

**Tempo estimado:** 3-4 horas
**Dificuldade:** Média

---

## 📚 ANTES DE COMEÇAR - Estude Isto

### PostgreSQL Básico (30 min)

- [PostgreSQL Tutorial - W3Schools](https://www.w3schools.com/postgresql/)
- [PostgreSQL Data Types](https://www.postgresql.org/docs/current/datatype.html)
- Foque em: PRIMARY KEY, FOREIGN KEY, INDEXES, JSONB

### SQLAlchemy ORM (1 hora)

- [SQLAlchemy Tutorial](https://docs.sqlalchemy.org/en/20/tutorial/)
- [SQLAlchemy Async](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)
- Foque em: Models, Relationships, Async sessions

### Alembic Migrations (30 min)

- [Alembic Tutorial](https://alembic.sqlalchemy.org/en/latest/tutorial.html)
- Foque em: Auto-generate, Upgrade, Downgrade

**📹 Vídeos Recomendados:**

- [SQLAlchemy 2.0 Tutorial - ArjanCodes](https://www.youtube.com/watch?v=AKQ3XEDI9Mw) (25 min)
- [FastAPI + SQLAlchemy - Pixegami](https://www.youtube.com/watch?v=2g1ZjA6zHRo) (35 min)

---

## 📊 Etapa 1: Desenhar Schema do Banco

### 1.1 Tabelas Necessárias (baseadas no V1)

```sql
-- TABELA 1: users (nova - não existia no V1)
users
├── id (PK)
├── email (UNIQUE)
├── username
├── hashed_password
├── full_name
├── is_active
├── is_superuser
├── email_verified
├── created_at
└── updated_at

-- TABELA 2: projects
projects
├── id (PK)
├── name
├── description
├── color
├── owner_id (FK -> users.id)
├── created_at
└── updated_at

-- TABELA 3: project_members (nova - RBAC)
project_members
├── id (PK)
├── project_id (FK -> projects.id)
├── user_id (FK -> users.id)
├── role (owner, admin, member, viewer)
├── joined_at
└── UNIQUE(project_id, user_id)

-- TABELA 4: tasks
tasks
├── id (PK)
├── project_id (FK -> projects.id)
├── created_by (FK -> users.id)
├── assigned_to (FK -> users.id, nullable)
├── title
├── description (TEXT)
├── permanent_notes (TEXT)
├── status (todo, in_progress, done)
├── priority (low, medium, high, critical)
├── due_date (nullable)
├── created_at
└── updated_at

-- TABELA 5: task_history
task_history
├── id (PK)
├── task_id (FK -> tasks.id)
├── user_id (FK -> users.id)
├── action (VARCHAR)
├── details (JSONB) -- PostgreSQL JSON!
├── created_at

-- TABELA 6: time_entries
time_entries
├── id (PK)
├── task_id (FK -> tasks.id)
├── user_id (FK -> users.id)
├── start_time (TIMESTAMP)
├── end_time (TIMESTAMP, nullable)
├── duration_minutes (INTEGER, calculado)
├── note (TEXT)
├── created_at

-- TABELA 7: progress_entries
progress_entries
├── id (PK)
├── task_id (FK -> tasks.id)
├── user_id (FK -> users.id)
├── entry (TEXT)
├── created_at

-- TABELA 8: task_notes
task_notes
├── id (PK)
├── task_id (FK -> tasks.id)
├── user_id (FK -> users.id)
├── note (TEXT)
├── created_at

-- TABELA 9: work_hours
work_hours
├── id (PK)
├── user_id (FK -> users.id)
├── date (DATE, UNIQUE per user)
├── hours_worked (REAL)
├── notes (TEXT)
├── hourly_data (JSONB) -- array de 24 horas
├── created_at
└── updated_at

-- TABELA 10: references
references
├── id (PK)
├── created_by (FK -> users.id)
├── project_id (FK -> projects.id, nullable)
├── title
├── content (TEXT)
├── category
├── favorite (BOOLEAN)
├── created_at
└── updated_at

-- TABELA 11: notifications (nova)
notifications
├── id (PK)
├── user_id (FK -> users.id)
├── type (task_due, task_assigned, timer_forgot, etc)
├── title
├── message
├── link (URL, nullable)
├── read (BOOLEAN)
├── created_at
```

### 1.2 Criar Diagrama ER (Opcional mas Recomendado)

Use [dbdiagram.io](https://dbdiagram.io/) (gratuito!) para visualizar:

````dbml
// Cole este código em dbdiagram.io

Table users {
  id integer [pk, increment]
  email varchar [unique, not null]
  username varchar [not null]
  hashed_password varchar [not null]
  full_name varchar
  is_active boolean [default: true]
  is_superuser boolean [default: false]
  email_verified boolean [default: false]
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]
}

Table projects {
  id integer [pk, increment]
  name varchar [not null]
  description text
  color varchar [not null]
  owner_id integer [ref: > users.id]
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]
}

---

## ▶️ Executando Migrations (Passo a Passo)

Este repositório usa Alembic para gerenciar migrations. Abaixo estão instruções reproduzíveis para executar migrations localmente ou via Docker Compose — úteis quando você for retomar o desenvolvimento em outra máquina.

Requisitos:
- Python (se for executar local)
- Docker & Docker Compose (recomendado)

1) Usando Docker Compose (recomendado)

```bash
# do diretório raiz do projeto (gerenciado-de-tarefas-v2)
docker compose up -d db
docker compose build backend
docker compose up -d backend

# executar a migration dentro do container backend
docker compose run --rm backend alembic -c alembic.ini upgrade head

# verificar versão atual da migration
docker compose run --rm backend alembic -c alembic.ini current
````

2. Executando localmente (sem Docker)

```bash
# a partir do diretório raiz do projeto
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements/dev.txt

# aponte DATABASE_URL para o Postgres de sua escolha
export DATABASE_URL=postgresql://th_user:th_pass@localhost:5432/th_db
cd backend
alembic -c alembic.ini upgrade head
alembic -c alembic.ini current
```

3. Gerar uma nova migration (modelo de uso)

```bash
# gere uma migration baseada nos modelos atuais (autogenerate)
alembic -c alembic.ini revision --autogenerate -m "add projects table"

# revise o arquivo gerado em alembic/versions/ e então aplique
alembic -c alembic.ini upgrade head
```

4. Dicas e troubleshooting

- Se o Alembic executar dentro do container e não achar `alembic`, verifique se as dependências foram instaladas no `Dockerfile`.
- Se o `alembic.ini` usa `sqlalchemy.url`, lembre-se de ajustar para o ambiente de produção (variáveis de CI/CD).
- Para ambientes com SQLAlchemy async, o `alembic/env.py` já está preparado para usar `asyncpg`.

Table project_members {
id integer [pk, increment]
project_id integer [ref: > projects.id]
user_id integer [ref: > users.id]
role varchar [not null] // owner, admin, member, viewer
joined_at timestamp [default: `now()`]

indexes {
(project_id, user_id) [unique]
}
}

Table tasks {
id integer [pk, increment]
project_id integer [ref: > projects.id]
created_by integer [ref: > users.id]
assigned_to integer [ref: > users.id]
title varchar [not null]
description text
permanent_notes text
status varchar [not null, default: "todo"]
priority varchar [not null, default: "medium"]
due_date date
created_at timestamp [default: `now()`]
updated_at timestamp [default: `now()`]
}

// ... adicione outras tabelas

````

---

## 🐍 Etapa 2: Configurar Alembic

### 2.1 Inicializar Alembic

```bash
cd /pioneira/docker/My/vikunja-v2/backend

# Certificar que venv está ativo
source venv/bin/activate

# Inicializar Alembic
alembic init alembic

# Estrutura criada:
# alembic/
# ├── env.py           # Configuração
# ├── script.py.mako   # Template de migration
# ├── versions/        # Migrations
# └── alembic.ini      # Config file
````

### 2.2 Configurar alembic.ini

```bash
# Edite alembic.ini
nano alembic.ini

# Encontre a linha:
# sqlalchemy.url = driver://user:pass@localhost/dbname

# COMENTE ela:
# sqlalchemy.url =

# Vamos usar config.py ao invés de hardcoded
```

### 2.3 Configurar alembic/env.py

**Substitua COMPLETAMENTE** o arquivo `alembic/env.py`:

```python
"""Alembic environment configuration."""
from logging.config import fileConfig

from sqlalchemy import engine_from_config, pool
from alembic import context

# Import settings and Base
from app.config import settings
from app.database import Base

# Import all models here so Alembic can detect them
from app.models.user import User
from app.models.project import Project, ProjectMember
from app.models.task import Task, TaskHistory
from app.models.time_entry import TimeEntry
from app.models.progress_entry import ProgressEntry
from app.models.task_note import TaskNote
from app.models.work_hours import WorkHours
from app.models.reference import Reference
from app.models.notification import Notification

# Alembic Config object
config = context.config

# Interpret the config file for Python logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Set target metadata
target_metadata = Base.metadata

# Override sqlalchemy.url with our settings
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL)


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
```

---

## 📝 Etapa 3: Criar Models SQLAlchemy

### 3.1 User Model

Crie `backend/app/models/user.py`:

```python
"""User model."""
from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    """User model for authentication and user management."""

    __tablename__ = "users"

    # Primary key
    id = Column(Integer, primary_key=True, index=True)

    # Authentication
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    # Profile
    full_name = Column(String, nullable=True)

    # Status
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    email_verified = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    owned_projects = relationship("Project", back_populates="owner", foreign_keys="Project.owner_id")
    project_memberships = relationship("ProjectMember", back_populates="user", cascade="all, delete-orphan")
    created_tasks = relationship("Task", back_populates="creator", foreign_keys="Task.created_by")
    assigned_tasks = relationship("Task", back_populates="assignee", foreign_keys="Task.assigned_to")
    time_entries = relationship("TimeEntry", back_populates="user", cascade="all, delete-orphan")
    progress_entries = relationship("ProgressEntry", back_populates="user", cascade="all, delete-orphan")
    task_notes = relationship("TaskNote", back_populates="user", cascade="all, delete-orphan")
    work_hours = relationship("WorkHours", back_populates="user", cascade="all, delete-orphan")
    references = relationship("Reference", back_populates="creator", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    task_history = relationship("TaskHistory", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email='{self.email}')>"
```

**📚 Referências:**

- [SQLAlchemy Relationships](https://docs.sqlalchemy.org/en/20/orm/relationships.html)
- [back_populates vs backref](https://docs.sqlalchemy.org/en/20/orm/relationship_api.html#sqlalchemy.orm.relationship.params.back_populates)

### 3.2 Project Models

Crie `backend/app/models/project.py`:

```python
"""Project and ProjectMember models."""
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database import Base


class Project(Base):
    """Project model for organizing tasks."""

    __tablename__ = "projects"

    # Primary key
    id = Column(Integer, primary_key=True, index=True)

    # Fields
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    color = Column(String(7), nullable=False)  # Hex color #RRGGBB

    # Owner
    owner_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    owner = relationship("User", back_populates="owned_projects", foreign_keys=[owner_id])
    members = relationship("ProjectMember", back_populates="project", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")
    references = relationship("Reference", back_populates="project")

    def __repr__(self) -> str:
        return f"<Project(id={self.id}, name='{self.name}')>"


class ProjectMember(Base):
    """ProjectMember model for RBAC (Role-Based Access Control)."""

    __tablename__ = "project_members"
    __table_args__ = (
        UniqueConstraint('project_id', 'user_id', name='unique_project_user'),
    )

    # Primary key
    id = Column(Integer, primary_key=True, index=True)

    # Foreign keys
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Role: owner, admin, member, viewer
    role = Column(String(20), nullable=False, default="member")

    # Timestamp
    joined_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    project = relationship("Project", back_populates="members")
    user = relationship("User", back_populates="project_memberships")

    def __repr__(self) -> str:
        return f"<ProjectMember(project_id={self.project_id}, user_id={self.user_id}, role='{self.role}')>"
```

### 3.3 Task Models

Crie `backend/app/models/task.py`:

```python
"""Task and TaskHistory models."""
from datetime import datetime, date
from sqlalchemy import Column, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship

from app.database import Base


class Task(Base):
    """Task model for work items."""

    __tablename__ = "tasks"

    # Primary key
    id = Column(Integer, primary_key=True, index=True)

    # Foreign keys
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    assigned_to = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Fields
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    permanent_notes = Column(Text, nullable=True)

    # Status: todo, in_progress, done
    status = Column(String(20), nullable=False, default="todo", index=True)

    # Priority: low, medium, high, critical
    priority = Column(String(20), nullable=False, default="medium", index=True)

    # Due date
    due_date = Column(Date, nullable=True)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    project = relationship("Project", back_populates="tasks")
    creator = relationship("User", back_populates="created_tasks", foreign_keys=[created_by])
    assignee = relationship("User", back_populates="assigned_tasks", foreign_keys=[assigned_to])
    history = relationship("TaskHistory", back_populates="task", cascade="all, delete-orphan")
    time_entries = relationship("TimeEntry", back_populates="task", cascade="all, delete-orphan")
    progress_entries = relationship("ProgressEntry", back_populates="task", cascade="all, delete-orphan")
    notes = relationship("TaskNote", back_populates="task", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Task(id={self.id}, title='{self.title[:30]}...')>"


class TaskHistory(Base):
    """TaskHistory model for audit trail."""

    __tablename__ = "task_history"

    # Primary key
    id = Column(Integer, primary_key=True, index=True)

    # Foreign keys
    task_id = Column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Fields
    action = Column(String(100), nullable=False)  # created, status_changed, etc
    details = Column(JSONB, nullable=True)  # JSON with before/after, etc

    # Timestamp
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    # Relationships
    task = relationship("Task", back_populates="history")
    user = relationship("User", back_populates="task_history")

    def __repr__(self) -> str:
        return f"<TaskHistory(id={self.id}, action='{self.action}')>"
```

**📚 JSONB no PostgreSQL:**

- [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)
- [SQLAlchemy JSONB](https://docs.sqlalchemy.org/en/20/dialects/postgresql.html#sqlalchemy.dialects.postgresql.JSONB)
- Permite queries dentro do JSON: `TaskHistory.details['changed_fields'].contains('status')`

### 3.4 TimeEntry Model

Crie `backend/app/models/time_entry.py`:

```python
"""TimeEntry model for time tracking."""
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.database import Base


class TimeEntry(Base):
    """TimeEntry model for tracking time spent on tasks."""

    __tablename__ = "time_entries"

    # Primary key
    id = Column(Integer, primary_key=True, index=True)

    # Foreign keys
    task_id = Column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Time range
    start_time = Column(DateTime, nullable=False, index=True)
    end_time = Column(DateTime, nullable=True)  # NULL = timer ainda ativo

    # Duration (calculado automaticamente)
    duration_minutes = Column(Integer, nullable=True)

    # Note
    note = Column(Text, nullable=True)

    # Timestamp
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    task = relationship("Task", back_populates="time_entries")
    user = relationship("User", back_populates="time_entries")

    def __repr__(self) -> str:
        return f"<TimeEntry(id={self.id}, task_id={self.task_id}, duration={self.duration_minutes}min)>"
```

### 3.5 Outros Models (crie arquivos separados)

**`models/progress_entry.py`:**

```python
"""ProgressEntry model."""
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.database import Base


class ProgressEntry(Base):
    """ProgressEntry model for task milestones."""

    __tablename__ = "progress_entries"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    entry = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    task = relationship("Task", back_populates="progress_entries")
    user = relationship("User", back_populates="progress_entries")
```

**`models/task_note.py`:**

```python
"""TaskNote model."""
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.database import Base


class TaskNote(Base):
    """TaskNote model for contextual notes."""

    __tablename__ = "task_notes"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    note = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    task = relationship("Task", back_populates="notes")
    user = relationship("User", back_populates="task_notes")
```

**`models/work_hours.py`:**

```python
"""WorkHours model."""
from datetime import datetime, date
from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship

from app.database import Base


class WorkHours(Base):
    """WorkHours model for daily work hours tracking."""

    __tablename__ = "work_hours"
    __table_args__ = (
        UniqueConstraint('user_id', 'date', name='unique_user_date'),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date = Column(Date, nullable=False, index=True)
    hours_worked = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    hourly_data = Column(JSONB, nullable=True)  # Array de 24 horas [0, 30, 60, ...]
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="work_hours")
```

**`models/reference.py`:**

```python
"""Reference model."""
from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class Reference(Base):
    """Reference model for knowledge base."""

    __tablename__ = "references"

    id = Column(Integer, primary_key=True, index=True)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(500), nullable=False)
    content = Column(Text, nullable=False)
    category = Column(String(100), nullable=True)
    favorite = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    creator = relationship("User", back_populates="references")
    project = relationship("Project", back_populates="references")
```

**`models/notification.py`:**

```python
"""Notification model."""
from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class Notification(Base):
    """Notification model for user alerts."""

    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(50), nullable=False)  # task_due, task_assigned, etc
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    link = Column(String(500), nullable=True)
    read = Column(Boolean, default=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="notifications")
```

### 3.6 Atualizar models/**init**.py

Crie `backend/app/models/__init__.py`:

```python
"""Models package."""
from app.models.user import User
from app.models.project import Project, ProjectMember
from app.models.task import Task, TaskHistory
from app.models.time_entry import TimeEntry
from app.models.progress_entry import ProgressEntry
from app.models.task_note import TaskNote
from app.models.work_hours import WorkHours
from app.models.reference import Reference
from app.models.notification import Notification

__all__ = [
    "User",
    "Project",
    "ProjectMember",
    "Task",
    "TaskHistory",
    "TimeEntry",
    "ProgressEntry",
    "TaskNote",
    "WorkHours",
    "Reference",
    "Notification",
]
```

---

## 🚀 Etapa 4: Criar Primeira Migration

```bash
# Certificar que está em backend/ e venv ativo
cd /pioneira/docker/My/vikunja-v2/backend
source venv/bin/activate

# Gerar migration automaticamente
alembic revision --autogenerate -m "Initial migration - all tables"

# Alembic vai criar arquivo em alembic/versions/xxxx_initial_migration.py
# Confira o arquivo gerado!
ls -la alembic/versions/

# Ver o que vai ser executado
cat alembic/versions/*_initial_migration*.py
```

**⚠️ IMPORTANTE:** Sempre revise a migration gerada antes de aplicar!

---

## 📊 Etapa 5: Aplicar Migration

```bash
# Certificar que PostgreSQL está rodando
cd ../../infrastructure/docker
docker compose ps postgres
# Se não estiver, suba:
docker compose up -d postgres

# Voltar para backend
cd ../../backend

# Aplicar migration (upgrade)
alembic upgrade head

# Verificar no PostgreSQL
docker compose -f ../../infrastructure/docker/docker-compose.yml exec postgres psql -U taskhistory -d taskhistory

# Dentro do psql:
\dt  # Listar tabelas
\d users  # Ver estrutura da tabela users
\d tasks  # Ver estrutura da tabela tasks
\q  # Sair
```

**✅ Sucesso!** Se viu 11 tabelas, tudo funcionou!

---

## 🌱 Etapa 6: Seeds (Dados de Teste)

Crie `backend/scripts/seed_database.py`:

```python
"""Seed database with test data."""
import asyncio
from datetime import datetime, timedelta
from passlib.context import CryptContext

from app.database import AsyncSessionLocal, engine, Base
from app.models import User, Project, ProjectMember, Task, TimeEntry

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def seed_data():
    """Seed database with initial data."""

    # Drop all tables (CUIDADO: isso apaga tudo!)
    # Descomente apenas se quiser reset completo
    # async with engine.begin() as conn:
    #     await conn.run_sync(Base.metadata.drop_all)
    #     await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        try:
            # 1. Criar usuários
            user1 = User(
                email="admin@taskhistory.com",
                username="admin",
                hashed_password=pwd_context.hash("admin123"),
                full_name="Admin User",
                is_superuser=True,
                email_verified=True,
            )

            user2 = User(
                email="john@example.com",
                username="john",
                hashed_password=pwd_context.hash("john123"),
                full_name="John Doe",
                email_verified=True,
            )

            session.add_all([user1, user2])
            await session.flush()  # Get IDs

            print(f"✅ Created users: {user1.id}, {user2.id}")

            # 2. Criar projetos
            project1 = Project(
                name="Backend - API Gateway",
                description="Desenvolvimento da API REST principal",
                color="#3b82f6",
                owner_id=user1.id,
            )

            project2 = Project(
                name="Frontend - Dashboard",
                description="Interface do usuário em React",
                color="#8b5cf6",
                owner_id=user1.id,
            )

            session.add_all([project1, project2])
            await session.flush()

            print(f"✅ Created projects: {project1.id}, {project2.id}")

            # 3. Adicionar membros aos projetos
            member1 = ProjectMember(
                project_id=project1.id,
                user_id=user2.id,
                role="member",
            )

            session.add(member1)

            # 4. Criar tasks
            task1 = Task(
                project_id=project1.id,
                created_by=user1.id,
                assigned_to=user2.id,
                title="Implementar autenticação JWT",
                description="Criar sistema de auth com JWT tokens",
                status="in_progress",
                priority="high",
                due_date=datetime.now().date() + timedelta(days=7),
            )

            task2 = Task(
                project_id=project1.id,
                created_by=user1.id,
                title="Configurar PostgreSQL",
                description="Setup banco de dados",
                status="done",
                priority="high",
            )

            task3 = Task(
                project_id=project2.id,
                created_by=user1.id,
                assigned_to=user2.id,
                title="Criar componente TaskCard",
                description="Component React para exibir tasks",
                status="todo",
                priority="medium",
                due_date=datetime.now().date() + timedelta(days=14),
            )

            session.add_all([task1, task2, task3])
            await session.flush()

            print(f"✅ Created tasks: {task1.id}, {task2.id}, {task3.id}")

            # 5. Criar time entries
            now = datetime.utcnow()
            entry1 = TimeEntry(
                task_id=task1.id,
                user_id=user2.id,
                start_time=now - timedelta(hours=3),
                end_time=now - timedelta(hours=1),
                duration_minutes=120,
                note="Estudando FastAPI auth",
            )

            entry2 = TimeEntry(
                task_id=task2.id,
                user_id=user1.id,
                start_time=now - timedelta(days=1, hours=2),
                end_time=now - timedelta(days=1),
                duration_minutes=120,
                note="Configurando PostgreSQL",
            )

            session.add_all([entry1, entry2])

            # Commit tudo
            await session.commit()

            print("\n🎉 Database seeded successfully!")
            print(f"   Users: 2")
            print(f"   Projects: 2")
            print(f"   Tasks: 3")
            print(f"   Time Entries: 2")

        except Exception as e:
            await session.rollback()
            print(f"❌ Error seeding database: {e}")
            raise


if __name__ == "__main__":
    print("🌱 Seeding database...")
    asyncio.run(seed_data())
```

**Executar seeds:**

```bash
# No backend/
python scripts/seed_database.py
```

---

## ✅ Etapa 7: Testar no PostgreSQL

```bash
# Conectar ao PostgreSQL
docker compose -f infrastructure/docker/docker-compose.yml exec postgres psql -U taskhistory -d taskhistory

# Queries de teste:
SELECT * FROM users;
SELECT * FROM projects;
SELECT * FROM tasks;
SELECT * FROM time_entries;

# Testar JOINS
SELECT
    t.id,
    t.title,
    p.name as project_name,
    u.username as assigned_to
FROM tasks t
JOIN projects p ON t.project_id = p.id
LEFT JOIN users u ON t.assigned_to = u.id;

# Sair
\q
```

---

## 🎯 Checklist de Conclusão

- [ ] Schema completo desenhado
- [ ] Alembic configurado
- [ ] Todos os models criados (11 tabelas)
- [ ] Migration inicial gerada
- [ ] Migration aplicada com sucesso
- [ ] Seeds executados
- [ ] Dados de teste inseridos
- [ ] Queries de teste funcionando
- [ ] Relacionamentos verificados

---

## 🔄 Comandos Úteis de Alembic

```bash
# Ver migrations aplicadas
alembic current

# Ver histórico
alembic history

# Reverter última migration
alembic downgrade -1

# Ir para migration específica
alembic downgrade <revision_id>

# Aplicar até versão específica
alembic upgrade <revision_id>

# Criar migration vazia (manual)
alembic revision -m "add index to tasks.title"
```

---

## 📚 Recursos Adicionais

### Documentação Oficial

- [SQLAlchemy 2.0 Docs](https://docs.sqlalchemy.org/en/20/)
- [Alembic Tutorial](https://alembic.sqlalchemy.org/en/latest/tutorial.html)
- [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)

### Tutoriais em Vídeo

- [SQLAlchemy 2.0 Tutorial](https://www.youtube.com/watch?v=AKQ3XEDI9Mw)
- [FastAPI + SQLAlchemy Async](https://www.youtube.com/watch?v=2g1ZjA6zHRo)
- [Alembic Migrations](https://www.youtube.com/watch?v=SdcH6IEi6nE)

### Exemplos de Código

- [FastAPI Full Stack Template](https://github.com/tiangolo/full-stack-fastapi-template)
- [SQLAlchemy Async Examples](https://github.com/sqlalchemy/sqlalchemy/tree/main/examples/asyncio)

---

## 🚀 Próximo Passo

Parabéns! 🎉 Seu banco de dados está pronto!

**Próximo:** [03-BACKEND-CORE.md](03-BACKEND-CORE.md) - Criar endpoints CRUD básicos

---

**Tempo gasto:** ~3-4 horas
**Próxima sessão:** Backend Core (CRUD)
