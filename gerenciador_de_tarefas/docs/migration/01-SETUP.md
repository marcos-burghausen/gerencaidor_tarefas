# Guia 01: Setup Inicial do Projeto V2

## 🎯 Objetivo

Criar a estrutura de diretórios e arquivos iniciais do projeto vikunja-v2 com configuração básica de backend FastAPI e preparação para frontend React.

## 📋 Pré-requisitos

Antes de começar, verifique:

```bash
# Python 3.11+
python --version
# Output: Python 3.11.x ou superior

# pip
pip --version

# Node.js 18+
node --version
# Output: v18.x.x ou superior

# npm
npm --version

# Docker
docker --version

# Docker Compose
docker compose version

# Git
git --version
```

## 📁 Etapa 1: Criar Estrutura de Diretórios

```bash
# Navegue para o diretório pai
cd /pioneira/docker/My/

# Crie o diretório do projeto V2
mkdir -p vikunja-v2
cd vikunja-v2

# Crie a estrutura de pastas do backend
mkdir -p backend/app/{models,schemas,api/v1,services,utils,websockets}
mkdir -p backend/tests
mkdir -p backend/alembic/versions
mkdir -p backend/requirements

# Crie a estrutura de pastas do frontend (preparação)
mkdir -p frontend/src/{components,hooks,services,stores,types,utils}
mkdir -p frontend/public
mkdir -p frontend/tests

# Crie diretórios de infraestrutura
mkdir -p infrastructure/{docker,kubernetes,nginx,monitoring,scripts}

# Crie diretórios de documentação
mkdir -p docs/{migration,api,deployment,development}

# Crie diretório .github para CI/CD
mkdir -p .github/workflows
```

## 📝 Etapa 2: Inicializar Git

```bash
# Inicializar repositório
git init

# Criar .gitignore
cat > .gitignore << 'EOF'
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
env/
venv/
ENV/
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg
.pytest_cache/
.coverage
htmlcov/

# FastAPI / Uvicorn
*.log

# Environment variables
.env
.env.local
.env.*.local

# IDEs
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Node / React
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
.pnpm-store/
dist/
build/
.cache/

# Database
*.db
*.sqlite
*.sqlite3
postgres-data/

# Docker
docker-compose.override.yml

# Alembic
alembic/versions/*.py
!alembic/versions/__init__.py

# Logs
logs/
*.log

# Backup
backups/

# Temporary
tmp/
temp/
EOF

# Primeiro commit
git add .gitignore
git commit -m "chore: initialize project with .gitignore"
```

## 🐍 Etapa 3: Setup Backend FastAPI

### 3.1 Criar requirements.txt

```bash
# Base dependencies
cat > backend/requirements/base.txt << 'EOF'
# FastAPI
fastapi==0.104.1
uvicorn[standard]==0.24.0
pydantic==2.5.0
pydantic-settings==2.1.0

# Database
sqlalchemy==2.0.23
asyncpg==0.29.0
alembic==1.13.0

# Auth
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6

# CORS
python-cors==1.0.0

# WebSocket
websockets==12.0

# Utils
python-dateutil==2.8.2
pytz==2023.3
EOF

# Development dependencies
cat > backend/requirements/dev.txt << 'EOF'
-r base.txt

# Testing
pytest==7.4.3
pytest-asyncio==0.21.1
pytest-cov==4.1.0
httpx==0.25.2

# Code quality
black==23.12.0
flake8==6.1.0
mypy==1.7.1
isort==5.13.0

# Dev tools
ipython==8.18.1
ipdb==0.13.13
EOF

# Production dependencies
cat > backend/requirements/prod.txt << 'EOF'
-r base.txt

# Production server
gunicorn==21.2.0

# Monitoring
prometheus-client==0.19.0

# Logging
structlog==23.2.0
EOF
```

### 3.2 Criar pyproject.toml

```bash
cat > backend/pyproject.toml << 'EOF'
[tool.black]
line-length = 100
target-version = ['py311']
include = '\.pyi?$'
extend-exclude = '''
/(
  # directories
  \.eggs
  | \.git
  | \.hg
  | \.mypy_cache
  | \.tox
  | \.venv
  | build
  | dist
)/
'''

[tool.isort]
profile = "black"
line_length = 100
skip_gitignore = true

[tool.pytest.ini_options]
testpaths = ["tests"]
python_files = "test_*.py"
python_functions = "test_*"
addopts = "-v --cov=app --cov-report=html --cov-report=term"
asyncio_mode = "auto"

[tool.mypy]
python_version = "3.11"
warn_return_any = true
warn_unused_configs = true
disallow_untyped_defs = true
EOF
```

### 3.3 Criar estrutura de arquivos Python

```bash
# Criar __init__.py files
touch backend/app/__init__.py
touch backend/app/models/__init__.py
touch backend/app/schemas/__init__.py
touch backend/app/api/__init__.py
touch backend/app/api/v1/__init__.py
touch backend/app/services/__init__.py
touch backend/app/utils/__init__.py
touch backend/app/websockets/__init__.py
touch backend/tests/__init__.py
```

### 3.4 Criar config.py

```bash
cat > backend/app/config.py << 'EOF'
"""
Application configuration using Pydantic Settings.
"""
from functools import lru_cache
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings."""

    # App
    APP_NAME: str = "Task History Hub V2"
    APP_VERSION: str = "2.0.0"
    DEBUG: bool = False

    # API
    API_V1_PREFIX: str = "/api/v1"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://taskhistory:password@postgres:5432/taskhistory"
    DATABASE_ECHO: bool = False

    # Auth
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    BACKEND_CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # Timezone
    TIMEZONE: str = "America/Sao_Paulo"  # UTC-3

    # Redis (optional)
    REDIS_URL: Optional[str] = None

    # Monitoring
    ENABLE_METRICS: bool = False

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


settings = get_settings()
EOF
```

### 3.5 Criar database.py

```bash
cat > backend/app/database.py << 'EOF'
"""
Database connection and session management.
"""
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import declarative_base

from app.config import settings

# Create async engine
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DATABASE_ECHO,
    future=True,
)

# Create session maker
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

# Create base class for models
Base = declarative_base()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Dependency for getting async database session.

    Yields:
        AsyncSession: Database session
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
EOF
```

### 3.6 Criar main.py (FastAPI app)

```bash
cat > backend/app/main.py << 'EOF'
"""
Main FastAPI application.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running"
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}


# Import and include routers (will add later)
# from app.api.v1 import auth, users, projects, tasks
# app.include_router(auth.router, prefix=settings.API_V1_PREFIX, tags=["auth"])
# app.include_router(users.router, prefix=settings.API_V1_PREFIX, tags=["users"])
# ...
EOF
```

### 3.7 Criar .env.example

```bash
cat > backend/.env.example << 'EOF'
# Application
APP_NAME=Task History Hub V2
APP_VERSION=2.0.0
DEBUG=True

# Database
DATABASE_URL=postgresql+asyncpg://taskhistory:password@localhost:5432/taskhistory

# Auth
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# CORS
BACKEND_CORS_ORIGINS=["http://localhost:5173","http://localhost:3000"]

# Timezone
TIMEZONE=America/Sao_Paulo

# Redis (optional)
REDIS_URL=redis://localhost:6379/0
EOF
```

## 🐳 Etapa 4: Setup Docker

### 4.1 Backend Dockerfile

```bash
cat > backend/Dockerfile << 'EOF'
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements/prod.txt requirements.txt

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY app/ ./app/
COPY alembic/ ./alembic/
COPY alembic.ini ./

# Expose port
EXPOSE 8000

# Run application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
EOF
```

### 4.2 Docker Compose

```bash
cat > infrastructure/docker/docker-compose.yml << 'EOF'
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: taskhistory-postgres
    environment:
      POSTGRES_DB: taskhistory
      POSTGRES_USER: taskhistory
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U taskhistory"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ../../backend
      dockerfile: Dockerfile
    container_name: taskhistory-backend
    environment:
      DATABASE_URL: postgresql+asyncpg://taskhistory:password@postgres:5432/taskhistory
      SECRET_KEY: dev-secret-key-change-in-production
      DEBUG: "True"
    ports:
      - "8000:8000"
    volumes:
      - ../../backend/app:/app/app
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  # Frontend (will add later)
  # frontend:
  #   ...

  # Redis (optional)
  # redis:
  #   image: redis:7-alpine
  #   container_name: taskhistory-redis
  #   ports:
  #     - "6379:6379"
  #   restart: unless-stopped

volumes:
  postgres_data:
EOF
```

## ✅ Etapa 5: Verificar Setup

### 5.1 Criar ambiente virtual Python

```bash
cd backend

# Criar venv
python -m venv venv

# Ativar venv (Linux/Mac)
source venv/bin/activate

# OU Windows
# venv\Scripts\activate

# Instalar dependências
pip install -r requirements/dev.txt
```

### 5.2 Testar aplicação localmente

```bash
# Ainda no diretório backend/
# Com venv ativado

# Criar .env para desenvolvimento local
cp .env.example .env

# Editar .env se necessário
# vim .env

# Iniciar PostgreSQL via Docker (apenas o banco)
cd ../infrastructure/docker
docker compose up -d postgres

# Aguardar banco estar pronto
sleep 10

# Voltar para backend
cd ../../backend

# Testar aplicação
uvicorn app.main:app --reload --port 8000
```

### 5.3 Testar endpoints

```bash
# Em outro terminal

# Test root
curl http://localhost:8000/
# Output: {"app":"Task History Hub V2","version":"2.0.0","status":"running"}

# Test health
curl http://localhost:8000/health
# Output: {"status":"healthy"}

# Test docs (abrir no navegador)
# http://localhost:8000/docs
```

### 5.4 Testar com Docker Compose

```bash
# Parar uvicorn local (Ctrl+C)

# Build e start todos os serviços
cd infrastructure/docker
docker compose up --build

# Testar
curl http://localhost:8000/
curl http://localhost:8000/health

# Ver logs
docker compose logs -f backend

# Parar
docker compose down
```

## 📝 Etapa 6: Criar README

````bash
cd /pioneira/docker/My/vikunja-v2

cat > README.md << 'EOF'
# Task History Hub V2

Sistema profissional de gerenciamento de tarefas e controle de tempo.

## 🚀 Stack Tecnológico

- **Backend:** FastAPI + Python 3.11+ + PostgreSQL
- **Frontend:** React + TypeScript + Tailwind CSS
- **DevOps:** Docker + Docker Compose + GitHub Actions

## 📋 Requisitos

- Python 3.11+
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15+

## 🛠️ Setup Rápido

```bash
# Clone o repositório
git clone <url>
cd vikunja-v2

# Subir com Docker Compose
cd infrastructure/docker
docker compose up -d

# Acessar
# Backend: http://localhost:8000
# Frontend: http://localhost:5173
# API Docs: http://localhost:8000/docs
````

## 📚 Documentação

Ver [00-OVERVIEW.md](00-OVERVIEW.md)

## 🧪 Desenvolvimento Local

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements/dev.txt
cp .env.example .env
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## 🧪 Testes

```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
```

## 📦 Build

```bash
# Docker
docker compose -f infrastructure/docker/docker-compose.yml build

# Backend
cd backend
pip install -r requirements/prod.txt

# Frontend
cd frontend
npm run build
```

## 📄 Licença

MIT
EOF

````

## 🎯 Etapa 7: Commit Inicial

```bash
git add .
git commit -m "feat: initial project setup

- FastAPI backend structure
- PostgreSQL configuration
- Docker Compose setup
- Development environment configuration
- Basic health check endpoints
"
````

## ✅ Checklist de Conclusão

Verifique se completou:

- [ ] Estrutura de diretórios criada
- [ ] Git inicializado e .gitignore configurado
- [ ] Backend dependencies (requirements.txt)
- [ ] Config.py com Pydantic Settings
- [ ] Database.py com SQLAlchemy async
- [ ] Main.py com FastAPI app básico
- [ ] Docker e Docker Compose configurados
- [ ] PostgreSQL rodando via Docker
- [ ] Backend respondendo em http://localhost:8000
- [ ] Swagger docs acessível em http://localhost:8000/docs
- [ ] README.md criado
- [ ] Commit inicial feito

## 🎯 Próximos Passos

Se tudo está funcionando:

1. ✅ Leia **[02-DATABASE.md](02-DATABASE.md)** para criar o schema do PostgreSQL
2. Configure Alembic para migrations
3. Crie os primeiros models (User, Project, Task)

## ⚠️ Troubleshooting

### Erro: "ModuleNotFoundError: No module named 'app'"

```bash
# Certifique-se de estar no diretório correto
cd backend
# E que o venv está ativado
source venv/bin/activate  # ou venv\Scripts\activate no Windows
```

### Erro: "Connection refused" ao acessar PostgreSQL

```bash
# Verificar se PostgreSQL está rodando
docker compose ps

# Ver logs
docker compose logs postgres

# Reiniciar
docker compose restart postgres
```

### Erro: "Port 8000 already in use"

```bash
# Encontrar processo usando porta 8000
lsof -i :8000  # Linux/Mac
# ou
netstat -ano | findstr :8000  # Windows

# Matar processo ou usar outra porta
uvicorn app.main:app --reload --port 8001
```

## 📞 Suporte

Problemas? Verifique:

- Logs do Docker: `docker compose logs`
- Documentação FastAPI: https://fastapi.tiangolo.com/
- Stack Overflow

---

**Status:** ✅ Setup completo
**Próximo:** [02-DATABASE.md](02-DATABASE.md)
