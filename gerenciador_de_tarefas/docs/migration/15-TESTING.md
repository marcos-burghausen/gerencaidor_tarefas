# Guia 15: Testing - Backend e Frontend (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

**Backend:**

1. Configurar pytest com async support
2. Criar fixtures reutilizáveis
3. Testar endpoints da API
4. Testar serviços e lógica de negócio
5. Configurar coverage reports

**Frontend:** 6. Configurar Vitest 7. Configurar React Testing Library 8. Testar componentes 9. Testar hooks customizados 10. E2E testing com Playwright

**Tempo estimado:** 6-7 horas
**Dificuldade:** Alta

---

## 📚 ANTES DE COMEÇAR - Estude Isto

### Pytest (1 hora) ⭐⭐⭐

- [Pytest Documentation](https://docs.pytest.org/)
- [Pytest Fixtures](https://docs.pytest.org/en/stable/fixture.html)
- [Async Testing](https://pytest-asyncio.readthedocs.io/)

### Testing FastAPI (45 min) ⭐⭐⭐

- [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/)
- [HTTPX Client](https://www.python-httpx.org/)

### Vitest (30 min) ⭐⭐

- [Vitest Guide](https://vitest.dev/guide/)
- [Vitest API](https://vitest.dev/api/)

### React Testing Library (1 hora) ⭐⭐⭐

- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Common Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

**📹 Vídeos Recomendados:**

- [FastAPI Testing Tutorial](https://www.youtube.com/watch?v=GxAGWLHVW48) (45 min)
- [React Testing Library](https://www.youtube.com/watch?v=7dTTFW7yACQ) (40 min)
- [Playwright E2E Testing](https://www.youtube.com/watch?v=wawbt1cATsk) (50 min)

---

# 🐍 PARTE 1: BACKEND TESTING (pytest)

## 📦 Etapa 1: Instalar Dependências de Teste

```bash
cd /pioneira/docker/My/vikunja-v2/backend

# Ativar venv
source venv/bin/activate

# Instalar dependências de teste
pip install pytest pytest-asyncio pytest-cov httpx

# Criar requirements-dev.txt
cat > requirements-dev.txt << 'EOF'
# Testing
pytest==7.4.3
pytest-asyncio==0.21.1
pytest-cov==4.1.0
httpx==0.25.1

# Linting
black==23.11.0
flake8==6.1.0
mypy==1.7.0
isort==5.12.0

# Pre-commit
pre-commit==3.5.0
EOF

# Instalar
pip install -r requirements-dev.txt

# Verificar
pytest --version
```

---

## 🔧 Etapa 2: Configurar Pytest

### 2.1 Criar pytest.ini

```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
asyncio_mode = auto
addopts =
    -v
    --strict-markers
    --cov=app
    --cov-report=html
    --cov-report=term-missing
    --no-cov-on-fail
markers =
    unit: Unit tests
    integration: Integration tests
    e2e: End-to-end tests
    slow: Slow running tests
```

### 2.2 Criar pyproject.toml (coverage config)

```toml
[tool.coverage.run]
omit = [
    "*/tests/*",
    "*/migrations/*",
    "*/__pycache__/*",
    "*/venv/*",
]

[tool.coverage.report]
exclude_lines = [
    "pragma: no cover",
    "def __repr__",
    "raise AssertionError",
    "raise NotImplementedError",
    "if __name__ == .__main__.:",
    "if TYPE_CHECKING:",
    "if typing.TYPE_CHECKING:",
]
```

---

## 🧪 Etapa 3: Criar Fixtures Base

### 3.1 Criar tests/conftest.py

```python
"""Pytest fixtures for testing."""
import asyncio
from typing import AsyncGenerator, Generator
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool

from app.main import app
from app.database import Base, get_db
from app.models.user import User
from app.models.project import Project, ProjectMember
from app.models.task import Task
from app.utils.security import get_password_hash, create_access_token
from app.config import settings


# Test database URL
TEST_DATABASE_URL = settings.DATABASE_URL.replace("/taskhistory", "/taskhistory_test")


# ============================================================================
# DATABASE FIXTURES
# ============================================================================

@pytest.fixture(scope="session")
def event_loop() -> Generator:
    """Create event loop for async tests."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session")
async def test_engine():
    """Create test database engine."""
    engine = create_async_engine(
        TEST_DATABASE_URL,
        echo=False,
        poolclass=NullPool,
    )

    # Create all tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    yield engine

    # Drop all tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

    await engine.dispose()


@pytest.fixture
async def db(test_engine) -> AsyncGenerator[AsyncSession, None]:
    """Create test database session."""
    TestSessionLocal = sessionmaker(
        test_engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )

    async with TestSessionLocal() as session:
        yield session
        await session.rollback()


@pytest.fixture
async def client(db: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """Create test HTTP client."""

    async def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db

    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac

    app.dependency_overrides.clear()


# ============================================================================
# USER FIXTURES
# ============================================================================

@pytest.fixture
async def test_user(db: AsyncSession) -> User:
    """Create a test user."""
    user = User(
        email="test@example.com",
        username="testuser",
        hashed_password=get_password_hash("testpassword"),
        full_name="Test User",
        is_active=True,
        email_verified=True,
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return user


@pytest.fixture
async def another_user(db: AsyncSession) -> User:
    """Create another test user."""
    user = User(
        email="another@example.com",
        username="anotheruser",
        hashed_password=get_password_hash("anotherpassword"),
        full_name="Another User",
        is_active=True,
        email_verified=True,
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return user


@pytest.fixture
def auth_headers(test_user: User) -> dict:
    """Generate auth headers for test user."""
    token = create_access_token(data={"sub": str(test_user.id)})
    return {"Authorization": f"Bearer {token}"}


# ============================================================================
# PROJECT FIXTURES
# ============================================================================

@pytest.fixture
async def test_project(db: AsyncSession, test_user: User) -> Project:
    """Create a test project."""
    project = Project(
        name="Test Project",
        description="Test project description",
        color="#3b82f6",
        owner_id=test_user.id,
    )

    db.add(project)
    await db.flush()

    # Add owner as member
    member = ProjectMember(
        project_id=project.id,
        user_id=test_user.id,
        role="owner",
    )
    db.add(member)

    await db.commit()
    await db.refresh(project)

    return project


# ============================================================================
# TASK FIXTURES
# ============================================================================

@pytest.fixture
async def test_task(db: AsyncSession, test_project: Project, test_user: User) -> Task:
    """Create a test task."""
    task = Task(
        title="Test Task",
        description="Test task description",
        status="todo",
        priority="medium",
        project_id=test_project.id,
        created_by=test_user.id,
    )

    db.add(task)
    await db.commit()
    await db.refresh(task)

    return task
```

---

## 🧪 Etapa 4: Testes de Autenticação

### 4.1 Criar tests/test_auth.py

```python
"""Tests for authentication endpoints."""
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User


@pytest.mark.unit
class TestAuth:
    """Authentication tests."""

    async def test_register_success(self, client: AsyncClient):
        """Test successful user registration."""
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "newuser@example.com",
                "username": "newuser",
                "password": "newpassword123",
                "full_name": "New User",
            },
        )

        assert response.status_code == 201
        data = response.json()
        assert data["success"] is True
        assert data["data"]["email"] == "newuser@example.com"
        assert data["data"]["username"] == "newuser"
        assert "hashed_password" not in data["data"]

    async def test_register_duplicate_email(self, client: AsyncClient, test_user: User):
        """Test registration with duplicate email."""
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": test_user.email,
                "username": "differentusername",
                "password": "password123",
            },
        )

        assert response.status_code == 400
        data = response.json()
        assert "already registered" in data["message"].lower()

    async def test_login_success(self, client: AsyncClient, test_user: User):
        """Test successful login."""
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "email": test_user.email,
                "password": "testpassword",
            },
        )

        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"

    async def test_login_wrong_password(self, client: AsyncClient, test_user: User):
        """Test login with wrong password."""
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "email": test_user.email,
                "password": "wrongpassword",
            },
        )

        assert response.status_code == 401

    async def test_login_nonexistent_user(self, client: AsyncClient):
        """Test login with nonexistent user."""
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "email": "nonexistent@example.com",
                "password": "password",
            },
        )

        assert response.status_code == 401

    async def test_get_me_authenticated(
        self, client: AsyncClient, test_user: User, auth_headers: dict
    ):
        """Test get current user when authenticated."""
        response = await client.get("/api/v1/auth/me", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert data["data"]["email"] == test_user.email
        assert data["data"]["username"] == test_user.username

    async def test_get_me_unauthenticated(self, client: AsyncClient):
        """Test get current user when not authenticated."""
        response = await client.get("/api/v1/auth/me")

        assert response.status_code == 401
```

---

## 🧪 Etapa 5: Testes de Projects

### 5.1 Criar tests/test_projects.py

```python
"""Tests for project endpoints."""
import pytest
from httpx import AsyncClient

from app.models.user import User
from app.models.project import Project


@pytest.mark.integration
class TestProjects:
    """Project CRUD tests."""

    async def test_create_project(self, client: AsyncClient, auth_headers: dict):
        """Test project creation."""
        response = await client.post(
            "/api/v1/projects",
            headers=auth_headers,
            json={
                "name": "New Project",
                "description": "Project description",
                "color": "#ff0000",
            },
        )

        assert response.status_code == 201
        data = response.json()
        assert data["success"] is True
        assert data["data"]["name"] == "New Project"
        assert data["data"]["color"] == "#ff0000"

    async def test_list_projects(
        self,
        client: AsyncClient,
        auth_headers: dict,
        test_project: Project,
    ):
        """Test listing projects."""
        response = await client.get("/api/v1/projects", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert len(data["data"]) >= 1
        assert data["meta"]["total"] >= 1

    async def test_get_project(
        self,
        client: AsyncClient,
        auth_headers: dict,
        test_project: Project,
    ):
        """Test getting single project."""
        response = await client.get(
            f"/api/v1/projects/{test_project.id}",
            headers=auth_headers,
        )

        assert response.status_code == 200
        data = response.json()
        assert data["data"]["id"] == test_project.id
        assert data["data"]["name"] == test_project.name

    async def test_update_project(
        self,
        client: AsyncClient,
        auth_headers: dict,
        test_project: Project,
    ):
        """Test updating project."""
        response = await client.patch(
            f"/api/v1/projects/{test_project.id}",
            headers=auth_headers,
            json={"name": "Updated Project Name"},
        )

        assert response.status_code == 200
        data = response.json()
        assert data["data"]["name"] == "Updated Project Name"

    async def test_delete_project(
        self,
        client: AsyncClient,
        auth_headers: dict,
        test_project: Project,
    ):
        """Test deleting project."""
        response = await client.delete(
            f"/api/v1/projects/{test_project.id}",
            headers=auth_headers,
        )

        assert response.status_code == 200

        # Verify project is archived
        get_response = await client.get(
            f"/api/v1/projects/{test_project.id}",
            headers=auth_headers,
        )
        assert get_response.json()["data"]["archived"] is True

    async def test_access_another_users_project(
        self,
        client: AsyncClient,
        auth_headers: dict,
        test_project: Project,
        another_user: User,
    ):
        """Test that user cannot access another user's private project."""
        # Create token for another_user
        from app.utils.security import create_access_token

        another_token = create_access_token(data={"sub": str(another_user.id)})
        another_headers = {"Authorization": f"Bearer {another_token}"}

        response = await client.get(
            f"/api/v1/projects/{test_project.id}",
            headers=another_headers,
        )

        assert response.status_code == 403
```

---

## 🧪 Etapa 6: Testes de Timer Service

### 6.1 Criar tests/test_timer_service.py

```python
"""Tests for timer service logic."""
import pytest
from datetime import datetime, timedelta

from app.services.timer_service import TimerService
from app.models.user import User
from app.models.task import Task
from app.schemas.time_entry import TimeEntryStart


@pytest.mark.unit
class TestTimerService:
    """Timer service unit tests."""

    async def test_start_timer(self, db, test_user: User, test_task: Task):
        """Test starting a timer."""
        timer_data = TimeEntryStart(
            task_id=test_task.id,
            description="Working on test task",
        )

        entry = await TimerService.start_timer(db, timer_data, test_user.id)

        assert entry.id is not None
        assert entry.task_id == test_task.id
        assert entry.user_id == test_user.id
        assert entry.is_running is True
        assert entry.start_time is not None
        assert entry.end_time is None

    async def test_cannot_start_multiple_timers(
        self, db, test_user: User, test_task: Task
    ):
        """Test that user cannot have multiple running timers."""
        from app.core.exceptions import ConflictException

        # Start first timer
        timer_data = TimeEntryStart(task_id=test_task.id)
        await TimerService.start_timer(db, timer_data, test_user.id)

        # Try to start second timer
        with pytest.raises(ConflictException):
            await TimerService.start_timer(db, timer_data, test_user.id)

    async def test_stop_timer(self, db, test_user: User, test_task: Task):
        """Test stopping a timer."""
        # Start timer
        timer_data = TimeEntryStart(task_id=test_task.id)
        entry = await TimerService.start_timer(db, timer_data, test_user.id)

        # Stop timer
        stopped_entry = await TimerService.stop_timer(db, entry.id, test_user.id)

        assert stopped_entry.is_running is False
        assert stopped_entry.end_time is not None
        assert stopped_entry.duration_minutes is not None
        assert stopped_entry.duration_minutes >= 0

    async def test_get_active_timer(self, db, test_user: User, test_task: Task):
        """Test getting active timer."""
        # No active timer initially
        active = await TimerService.get_active_timer(db, test_user.id)
        assert active is None

        # Start timer
        timer_data = TimeEntryStart(task_id=test_task.id)
        entry = await TimerService.start_timer(db, timer_data, test_user.id)

        # Should find active timer
        active = await TimerService.get_active_timer(db, test_user.id)
        assert active is not None
        assert active.id == entry.id

    @pytest.mark.slow
    async def test_overlap_detection(self, db, test_user: User, test_task: Task):
        """Test time entry overlap detection."""
        from app.schemas.time_entry import TimeEntryManual
        from app.core.exceptions import ConflictException

        now = datetime.now()

        # Create first entry
        entry1_data = TimeEntryManual(
            task_id=test_task.id,
            start_time=now,
            end_time=now + timedelta(hours=2),
        )
        await TimerService.create_manual_entry(db, entry1_data, test_user.id)

        # Try to create overlapping entry
        entry2_data = TimeEntryManual(
            task_id=test_task.id,
            start_time=now + timedelta(hours=1),  # Overlaps!
            end_time=now + timedelta(hours=3),
        )

        with pytest.raises(ConflictException):
            await TimerService.create_manual_entry(db, entry2_data, test_user.id)
```

---

## 🏃 Etapa 7: Executar Testes Backend

```bash
cd /pioneira/docker/My/vikunja-v2/backend

# Criar database de teste
createdb taskhistory_test

# Executar todos os testes
pytest

# Executar com coverage
pytest --cov

# Executar apenas unit tests
pytest -m unit

# Executar apenas integration tests
pytest -m integration

# Executar testes específicos
pytest tests/test_auth.py

# Executar com output detalhado
pytest -vv

# Ver coverage report HTML
pytest --cov --cov-report=html
open htmlcov/index.html
```

---

# ⚛️ PARTE 2: FRONTEND TESTING (Vitest)

## 📦 Etapa 8: Instalar Dependências Frontend

```bash
cd /pioneira/docker/My/vikunja-v2/frontend

# Instalar Vitest e Testing Library
npm install -D vitest @vitest/ui
npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm install -D jsdom
npm install -D @faker-js/faker  # Para dados fake

# Instalar MSW (Mock Service Worker) para mockar API
npm install -D msw
```

---

## 🔧 Etapa 9: Configurar Vitest

### 9.1 Atualizar vite.config.ts

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/tests/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      exclude: [
        "node_modules/",
        "src/tests/",
        "**/*.spec.ts",
        "**/*.test.ts",
        "**/*.spec.tsx",
        "**/*.test.tsx",
      ],
    },
  },
});
```

### 9.2 Criar src/tests/setup.ts

```typescript
import { expect, afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import * as matchers from "@testing-library/jest-dom/matchers";

// Extend Vitest matchers
expect.extend(matchers);

// Cleanup after each test
afterEach(() => {
  cleanup();
});
```

### 9.3 Atualizar package.json scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
  }
}
```

---

## 🧪 Etapa 10: Testes de Componentes

### 10.1 Criar src/components/common/**tests**/Button.test.tsx

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button';

describe('Button Component', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    const button = screen.getByText('Click me');
    await userEvent.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);

    const button = screen.getByText('Click me');
    expect(button).toBeDisabled();
  });

  it('applies variant classes', () => {
    const { container } = render(<Button variant="primary">Click me</Button>);
    const button = container.querySelector('.btn-primary');
    expect(button).toBeInTheDocument();
  });
});
```

---

## 🧪 Etapa 11: Testes de Hooks

### 11.1 Criar src/hooks/**tests**/useAuth.test.tsx

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from '../useAuth';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useAuth Hook', () => {
  let wrapper: any;

  beforeEach(() => {
    wrapper = createWrapper();
    localStorage.clear();
  });

  it('starts with no user', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('sets user after login', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Mock successful login
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      username: 'testuser',
    };

    // Simulate login
    result.current.setUser(mockUser);

    await waitFor(() => {
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });
});
```

---

## 🏃 Etapa 12: Executar Testes Frontend

```bash
cd /pioneira/docker/My/vikunja-v2/frontend

# Executar testes
npm test

# Com UI
npm run test:ui

# Com coverage
npm run test:coverage

# Watch mode (re-run on changes)
npm test -- --watch
```

---

## ✅ Checklist de Conclusão

**Backend:**

- [ ] pytest configurado
- [ ] Fixtures base criadas
- [ ] Auth tests passando
- [ ] Project tests passando
- [ ] Service tests passando
- [ ] Coverage > 70%

**Frontend:**

- [ ] Vitest configurado
- [ ] Testing Library instalado
- [ ] Component tests criados
- [ ] Hook tests criados
- [ ] Coverage > 60%

---

## 🚀 Próximo Passo

Sistema de testes configurado! 🎉

**Próximo:** [16-DOCKER.md](16-DOCKER.md) - Containerização com Docker

---

**Tempo gasto:** ~6-7 horas
**Próxima sessão:** Docker + DevOps
