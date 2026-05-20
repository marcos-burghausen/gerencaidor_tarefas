# Guia 03: FastAPI Core - Estrutura e Configuração (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

1. Estruturar o backend FastAPI profissionalmente
2. Configurar settings com Pydantic BaseSettings
3. Criar schemas de resposta padrão
4. Implementar error handlers globais
5. Configurar logging estruturado
6. Criar middleware customizado
7. Implementar health checks e metrics

**Tempo estimado:** 3-4 horas
**Dificuldade:** Média

---

## 📚 ANTES DE COMEÇAR - Estude Isto

### FastAPI Fundamentals (1 hora) ⭐⭐⭐

- [FastAPI Tutorial](https://fastapi.tiangolo.com/tutorial/) - Seções 1-8
- [Bigger Applications](https://fastapi.tiangolo.com/tutorial/bigger-applications/)
- [Background Tasks](https://fastapi.tiangolo.com/tutorial/background-tasks/)

### Pydantic Settings (30 min)

- [Pydantic Settings](https://docs.pydantic.dev/latest/usage/pydantic_settings/)
- [Environment Variables](https://docs.pydantic.dev/latest/usage/settings/)

### Python Logging (30 min)

- [Logging HOWTO](https://docs.python.org/3/howto/logging.html)
- [Structlog](https://www.structlog.org/en/stable/)

**📹 Vídeos Recomendados:**

- [FastAPI Beyond CRUD - ArjanCodes](https://www.youtube.com/watch?v=SORiTsvnU28) (40 min)
- [FastAPI Project Structure](https://www.youtube.com/watch?v=0RS9W8MtZe4) (25 min)

---

## 📁 Etapa 1: Estrutura de Diretórios Completa

Crie a estrutura:

```bash
cd /pioneira/docker/My/vikunja-v2/backend

mkdir -p app/{api/{v1,middleware},core,schemas,services,utils,models}
mkdir -p tests/{unit,integration,e2e}
mkdir -p logs

tree app/
```

Estrutura final:

```
app/
├── __init__.py
├── main.py                 # Entry point
├── config.py              # Settings
├── database.py            # DB connection
│
├── api/
│   ├── __init__.py
│   ├── deps.py           # Dependencies (já criado)
│   ├── middleware/
│   │   ├── __init__.py
│   │   ├── error_handler.py
│   │   └── logging_middleware.py
│   └── v1/
│       ├── __init__.py
│       ├── auth.py       # Auth endpoints (já criado)
│       ├── projects.py   # Projects CRUD
│       ├── tasks.py      # Tasks CRUD
│       └── users.py      # Users management
│
├── core/
│   ├── __init__.py
│   ├── exceptions.py     # Custom exceptions
│   ├── responses.py      # Standard responses
│   └── logging.py        # Logging config
│
├── models/               # SQLAlchemy models (já criado)
│   ├── __init__.py
│   └── user.py
│
├── schemas/              # Pydantic schemas
│   ├── __init__.py
│   ├── auth.py          # Auth schemas (já criado)
│   ├── common.py        # Common schemas
│   ├── project.py       # Project schemas
│   └── task.py          # Task schemas
│
├── services/             # Business logic
│   ├── __init__.py
│   └── auth_service.py  # (já criado)
│
└── utils/                # Utilities
    ├── __init__.py
    └── security.py      # (já criado)
```

---

## ⚙️ Etapa 2: Configuração Avançada com Pydantic Settings

### 2.1 Atualizar app/config.py

```python
"""Application configuration using Pydantic Settings."""
from typing import List, Optional
from pydantic import BaseSettings, PostgresDsn, validator
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings."""

    # Application
    APP_NAME: str = "Task History Hub V2"
    APP_VERSION: str = "2.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"  # development, staging, production

    # API
    API_V1_PREFIX: str = "/api/v1"

    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Database
    DATABASE_URL: PostgresDsn
    DB_ECHO: bool = False  # Log SQL queries
    DB_POOL_SIZE: int = 5
    DB_MAX_OVERFLOW: int = 10

    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",  # Vite default
    ]

    @validator("BACKEND_CORS_ORIGINS", pre=True)
    def assemble_cors_origins(cls, v):
        """Parse CORS origins from string or list."""
        if isinstance(v, str):
            return [i.strip() for i in v.split(",")]
        return v

    # Redis (for caching and WebSocket)
    REDIS_URL: Optional[str] = "redis://localhost:6379/0"

    # Logging
    LOG_LEVEL: str = "INFO"  # DEBUG, INFO, WARNING, ERROR, CRITICAL
    LOG_FORMAT: str = "json"  # json or console

    # Email (para notificações futuras)
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: Optional[int] = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    EMAILS_FROM_EMAIL: Optional[str] = None

    # File Upload
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024  # 10MB
    UPLOAD_DIR: str = "./uploads"

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 60

    # Timezone
    TIMEZONE: str = "America/Sao_Paulo"  # UTC-3

    class Config:
        """Pydantic config."""
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """
    Get cached settings instance.

    Using lru_cache ensures settings are loaded only once.
    """
    return Settings()


settings = get_settings()
```

### 2.2 Atualizar .env.example

```bash
# Application
APP_NAME="Task History Hub V2"
APP_VERSION="2.0.0"
DEBUG=true
ENVIRONMENT=development

# Security
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Database
DATABASE_URL=postgresql+asyncpg://taskuser:taskpass@localhost:5432/taskhistory

# CORS
BACKEND_CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Redis
REDIS_URL=redis://localhost:6379/0

# Logging
LOG_LEVEL=DEBUG
LOG_FORMAT=console

# Timezone
TIMEZONE=America/Sao_Paulo
```

---

## 🎯 Etapa 3: Schemas de Resposta Padrão

### 3.1 Criar app/schemas/common.py

```python
"""Common schemas used across the API."""
from typing import Generic, TypeVar, Optional, List
from pydantic import BaseModel
from pydantic.generics import GenericModel

DataType = TypeVar("DataType")


class ResponseBase(BaseModel):
    """Base response schema."""
    success: bool = True
    message: Optional[str] = None


class SuccessResponse(ResponseBase):
    """Success response without data."""
    pass


class ErrorResponse(ResponseBase):
    """Error response schema."""
    success: bool = False
    error_code: Optional[str] = None
    details: Optional[dict] = None


class DataResponse(GenericModel, Generic[DataType]):
    """Response with single data object."""
    success: bool = True
    message: Optional[str] = None
    data: DataType


class PaginationMeta(BaseModel):
    """Pagination metadata."""
    page: int
    per_page: int
    total: int
    total_pages: int
    has_next: bool
    has_prev: bool


class PaginatedResponse(GenericModel, Generic[DataType]):
    """Response with paginated data."""
    success: bool = True
    message: Optional[str] = None
    data: List[DataType]
    meta: PaginationMeta


class HealthResponse(BaseModel):
    """Health check response."""
    status: str = "healthy"
    version: str
    environment: str
    database: str = "unknown"
    redis: str = "unknown"


class MetricsResponse(BaseModel):
    """Metrics response."""
    uptime_seconds: float
    requests_total: int
    requests_per_minute: float
    database_connections: int
    memory_usage_mb: float
```

**📚 Exemplo de uso:**

```python
from app.schemas.common import DataResponse, PaginatedResponse
from app.schemas.task import TaskResponse

# Resposta com um objeto
@router.get("/{task_id}", response_model=DataResponse[TaskResponse])
async def get_task(task_id: int):
    task = await task_service.get(task_id)
    return DataResponse(data=task)

# Resposta paginada
@router.get("/", response_model=PaginatedResponse[TaskResponse])
async def list_tasks(page: int = 1, per_page: int = 20):
    tasks, total = await task_service.list_paginated(page, per_page)
    return PaginatedResponse(
        data=tasks,
        meta=PaginationMeta(
            page=page,
            per_page=per_page,
            total=total,
            total_pages=(total + per_page - 1) // per_page,
            has_next=page * per_page < total,
            has_prev=page > 1
        )
    )
```

---

## 🚨 Etapa 4: Exception Handlers Globais

### 4.1 Criar app/core/exceptions.py

```python
"""Custom exceptions."""
from typing import Optional


class AppException(Exception):
    """Base application exception."""

    def __init__(
        self,
        message: str,
        error_code: Optional[str] = None,
        status_code: int = 500,
        details: Optional[dict] = None
    ):
        self.message = message
        self.error_code = error_code or "INTERNAL_ERROR"
        self.status_code = status_code
        self.details = details or {}
        super().__init__(self.message)


class NotFoundException(AppException):
    """Resource not found exception."""

    def __init__(self, resource: str, identifier: any):
        super().__init__(
            message=f"{resource} with id '{identifier}' not found",
            error_code="NOT_FOUND",
            status_code=404,
            details={"resource": resource, "id": identifier}
        )


class UnauthorizedException(AppException):
    """Unauthorized access exception."""

    def __init__(self, message: str = "Unauthorized"):
        super().__init__(
            message=message,
            error_code="UNAUTHORIZED",
            status_code=401
        )


class ForbiddenException(AppException):
    """Forbidden access exception."""

    def __init__(self, message: str = "Forbidden"):
        super().__init__(
            message=message,
            error_code="FORBIDDEN",
            status_code=403
        )


class ValidationException(AppException):
    """Validation error exception."""

    def __init__(self, message: str, details: Optional[dict] = None):
        super().__init__(
            message=message,
            error_code="VALIDATION_ERROR",
            status_code=422,
            details=details
        )


class ConflictException(AppException):
    """Conflict exception (e.g., duplicate resource)."""

    def __init__(self, message: str, details: Optional[dict] = None):
        super().__init__(
            message=message,
            error_code="CONFLICT",
            status_code=409,
            details=details
        )


class RateLimitException(AppException):
    """Rate limit exceeded exception."""

    def __init__(self):
        super().__init__(
            message="Rate limit exceeded. Please try again later.",
            error_code="RATE_LIMIT_EXCEEDED",
            status_code=429
        )
```

### 4.2 Criar app/api/middleware/error_handler.py

```python
"""Global error handler middleware."""
import traceback
from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.core.exceptions import AppException
from app.schemas.common import ErrorResponse
from app.core.logging import get_logger

logger = get_logger(__name__)


async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    """Handle custom application exceptions."""
    logger.warning(
        f"Application exception: {exc.message}",
        extra={
            "error_code": exc.error_code,
            "status_code": exc.status_code,
            "details": exc.details,
            "path": request.url.path
        }
    )

    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            success=False,
            message=exc.message,
            error_code=exc.error_code,
            details=exc.details
        ).dict()
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """Handle Pydantic validation errors."""
    errors = {}
    for error in exc.errors():
        field = ".".join(str(x) for x in error["loc"] if x != "body")
        errors[field] = error["msg"]

    logger.warning(
        "Validation error",
        extra={"errors": errors, "path": request.url.path}
    )

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=ErrorResponse(
            success=False,
            message="Validation error",
            error_code="VALIDATION_ERROR",
            details={"errors": errors}
        ).dict()
    )


async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    """Handle SQLAlchemy database errors."""
    logger.error(
        f"Database error: {str(exc)}",
        extra={"path": request.url.path, "traceback": traceback.format_exc()}
    )

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=ErrorResponse(
            success=False,
            message="Database error occurred",
            error_code="DATABASE_ERROR"
        ).dict()
    )


async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Handle unexpected exceptions."""
    logger.error(
        f"Unhandled exception: {str(exc)}",
        extra={
            "path": request.url.path,
            "exception_type": type(exc).__name__,
            "traceback": traceback.format_exc()
        }
    )

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=ErrorResponse(
            success=False,
            message="An unexpected error occurred",
            error_code="INTERNAL_ERROR"
        ).dict()
    )
```

---

## 📝 Etapa 5: Logging Estruturado

### 5.1 Criar app/core/logging.py

```python
"""Structured logging configuration."""
import logging
import sys
from typing import Any
from app.config import settings


def setup_logging():
    """Configure application logging."""

    # Configure root logger
    root_logger = logging.getLogger()
    root_logger.setLevel(getattr(logging, settings.LOG_LEVEL))

    # Remove existing handlers
    for handler in root_logger.handlers[:]:
        root_logger.removeHandler(handler)

    # Create console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(getattr(logging, settings.LOG_LEVEL))

    # Format based on settings
    if settings.LOG_FORMAT == "json":
        from pythonjsonlogger import jsonlogger

        formatter = jsonlogger.JsonFormatter(
            '%(asctime)s %(name)s %(levelname)s %(message)s',
            timestamp=True
        )
    else:
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
            datefmt='%Y-%m-%d %H:%M:%S'
        )

    console_handler.setFormatter(formatter)
    root_logger.addHandler(console_handler)

    # Silence noisy libraries
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
    logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)


def get_logger(name: str) -> logging.Logger:
    """Get a logger instance."""
    return logging.getLogger(name)


class LoggerAdapter(logging.LoggerAdapter):
    """Logger adapter with extra context."""

    def process(self, msg: str, kwargs: Any) -> tuple:
        """Add extra context to log messages."""
        extra = kwargs.get("extra", {})
        extra.update(self.extra)
        kwargs["extra"] = extra
        return msg, kwargs
```

### 5.2 Instalar python-json-logger

```bash
pip install python-json-logger
```

### 5.3 Criar app/api/middleware/logging_middleware.py

```python
"""Logging middleware for request/response logging."""
import time
import uuid
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from app.core.logging import get_logger

logger = get_logger(__name__)


class LoggingMiddleware(BaseHTTPMiddleware):
    """Middleware to log all requests and responses."""

    async def dispatch(self, request: Request, call_next):
        """Process request and log details."""

        # Generate request ID
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id

        # Start timer
        start_time = time.time()

        # Log request
        logger.info(
            f"Request started: {request.method} {request.url.path}",
            extra={
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "query_params": dict(request.query_params),
                "client_host": request.client.host if request.client else None
            }
        )

        # Process request
        try:
            response = await call_next(request)

            # Calculate duration
            duration = time.time() - start_time

            # Log response
            logger.info(
                f"Request completed: {request.method} {request.url.path}",
                extra={
                    "request_id": request_id,
                    "method": request.method,
                    "path": request.url.path,
                    "status_code": response.status_code,
                    "duration_ms": round(duration * 1000, 2)
                }
            )

            # Add request ID to response headers
            response.headers["X-Request-ID"] = request_id

            return response

        except Exception as e:
            duration = time.time() - start_time

            logger.error(
                f"Request failed: {request.method} {request.url.path}",
                extra={
                    "request_id": request_id,
                    "method": request.method,
                    "path": request.url.path,
                    "duration_ms": round(duration * 1000, 2),
                    "error": str(e)
                }
            )
            raise
```

---

## 🏥 Etapa 6: Health Checks e Metrics

### 6.1 Criar app/api/v1/health.py

```python
"""Health check and metrics endpoints."""
import time
from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

from app.database import get_db
from app.schemas.common import HealthResponse, MetricsResponse
from app.config import settings

router = APIRouter()

# Startup time for uptime calculation
startup_time = time.time()
request_count = 0


@router.get("/health", response_model=HealthResponse)
async def health_check(db: AsyncSession = Depends(get_db)):
    """
    Health check endpoint.

    Checks:
    - API is running
    - Database connection is working
    - Redis connection (if configured)
    """
    health_status = {
        "status": "healthy",
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "database": "unknown",
        "redis": "unknown"
    }

    # Check database
    try:
        await db.execute(text("SELECT 1"))
        health_status["database"] = "healthy"
    except Exception as e:
        health_status["database"] = f"unhealthy: {str(e)}"
        health_status["status"] = "degraded"

    # Check Redis (if configured)
    if settings.REDIS_URL:
        try:
            # TODO: Add Redis health check
            health_status["redis"] = "not_implemented"
        except Exception as e:
            health_status["redis"] = f"unhealthy: {str(e)}"

    return HealthResponse(**health_status)


@router.get("/metrics", response_model=MetricsResponse)
async def get_metrics(db: AsyncSession = Depends(get_db)):
    """
    Get application metrics.

    Returns:
    - Uptime
    - Request counts
    - Database pool stats
    - Memory usage
    """
    global request_count
    request_count += 1

    uptime = time.time() - startup_time
    requests_per_minute = (request_count / uptime) * 60 if uptime > 0 else 0

    # Get database pool stats
    engine = db.get_bind()
    pool = engine.pool
    db_connections = pool.size() if hasattr(pool, 'size') else 0

    # Get memory usage (simplified)
    import psutil
    process = psutil.Process()
    memory_mb = process.memory_info().rss / 1024 / 1024

    return MetricsResponse(
        uptime_seconds=round(uptime, 2),
        requests_total=request_count,
        requests_per_minute=round(requests_per_minute, 2),
        database_connections=db_connections,
        memory_usage_mb=round(memory_mb, 2)
    )


@router.get("/ping")
async def ping():
    """Simple ping endpoint."""
    return {"ping": "pong", "timestamp": datetime.utcnow().isoformat()}
```

### 6.2 Instalar psutil

```bash
pip install psutil
```

---

## 🔗 Etapa 7: Atualizar Main App

### 7.1 Atualizar app/main.py

```python
"""Main FastAPI application."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.config import settings
from app.core.logging import setup_logging
from app.core.exceptions import AppException
from app.api.middleware.error_handler import (
    app_exception_handler,
    validation_exception_handler,
    sqlalchemy_exception_handler,
    generic_exception_handler
)
from app.api.middleware.logging_middleware import LoggingMiddleware
from app.api.v1 import auth, health

# Setup logging
setup_logging()

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
    docs_url="/docs" if settings.DEBUG else None,  # Disable in production
    redoc_url="/redoc" if settings.DEBUG else None,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add custom middleware
app.add_middleware(LoggingMiddleware)

# Register exception handlers
app.add_exception_handler(AppException, app_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(SQLAlchemyError, sqlalchemy_exception_handler)
app.add_exception_handler(Exception, generic_exception_handler)

# Include routers
app.include_router(health.router, prefix=f"{settings.API_V1_PREFIX}", tags=["health"])
app.include_router(auth.router, prefix=f"{settings.API_V1_PREFIX}/auth", tags=["auth"])


@app.on_event("startup")
async def startup_event():
    """Run on application startup."""
    from app.core.logging import get_logger
    logger = get_logger(__name__)

    logger.info(
        f"Starting {settings.APP_NAME} v{settings.APP_VERSION}",
        extra={
            "environment": settings.ENVIRONMENT,
            "debug": settings.DEBUG
        }
    )


@app.on_event("shutdown")
async def shutdown_event():
    """Run on application shutdown."""
    from app.core.logging import get_logger
    logger = get_logger(__name__)

    logger.info("Shutting down application")


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "environment": settings.ENVIRONMENT,
        "docs_url": "/docs" if settings.DEBUG else "disabled"
    }
```

---

## 🧪 Etapa 8: Testar Tudo

### 8.1 Iniciar aplicação

```bash
cd /pioneira/docker/My/vikunja-v2/backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

### 8.2 Testar endpoints

**1. Root:**

```bash
curl http://localhost:8000/

# Resposta:
# {
#   "app": "Task History Hub V2",
#   "version": "2.0.0",
#   "status": "running",
#   "environment": "development",
#   "docs_url": "/docs"
# }
```

**2. Health check:**

```bash
curl http://localhost:8000/api/v1/health

# Resposta:
# {
#   "status": "healthy",
#   "version": "2.0.0",
#   "environment": "development",
#   "database": "healthy",
#   "redis": "unknown"
# }
```

**3. Metrics:**

```bash
curl http://localhost:8000/api/v1/metrics

# Resposta:
# {
#   "uptime_seconds": 45.23,
#   "requests_total": 3,
#   "requests_per_minute": 3.98,
#   "database_connections": 5,
#   "memory_usage_mb": 124.5
# }
```

**4. Testar erro (404):**

```bash
curl http://localhost:8000/api/v1/nonexistent

# Resposta:
# {
#   "success": false,
#   "message": "Not Found",
#   "error_code": "NOT_FOUND"
# }
```

**5. Verificar logs:**

```bash
# Os logs devem aparecer no terminal com:
# - request_id
# - method
# - path
# - status_code
# - duration_ms
```

### 8.3 Testar no Swagger

1. Acesse: http://localhost:8000/docs
2. Teste `/api/v1/health` (GET)
3. Teste `/api/v1/metrics` (GET)
4. Teste `/api/v1/ping` (GET)
5. Verifique que auth endpoints estão disponíveis

---

## 🧪 Etapa 9: Testes Automatizados

Crie `tests/test_core.py`:

```python
"""Tests for core functionality."""
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_root(client: AsyncClient):
    """Test root endpoint."""
    response = await client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "running"
    assert "version" in data


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient):
    """Test health check endpoint."""
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["healthy", "degraded"]


@pytest.mark.asyncio
async def test_metrics(client: AsyncClient):
    """Test metrics endpoint."""
    response = await client.get("/api/v1/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "uptime_seconds" in data
    assert "requests_total" in data


@pytest.mark.asyncio
async def test_404_error(client: AsyncClient):
    """Test 404 error handling."""
    response = await client.get("/nonexistent")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_request_id_in_headers(client: AsyncClient):
    """Test that X-Request-ID is in response headers."""
    response = await client.get("/api/v1/ping")
    assert "X-Request-ID" in response.headers
```

**Executar:**

```bash
pytest tests/test_core.py -v
```

---

## ✅ Checklist de Conclusão

- [ ] Estrutura de diretórios criada
- [ ] Settings com Pydantic configurado
- [ ] .env criado e configurado
- [ ] Schemas de resposta padrão criados
- [ ] Custom exceptions implementadas
- [ ] Error handlers globais registrados
- [ ] Logging estruturado configurado
- [ ] Logging middleware funcionando
- [ ] Health check endpoint funcionando
- [ ] Metrics endpoint funcionando
- [ ] Request ID em headers
- [ ] Testes automatizados passando
- [ ] Documentação Swagger acessível
- [ ] Logs aparecem no formato correto

---

## 📚 Recursos Adicionais

### Documentação

- [FastAPI Best Practices](https://github.com/zhanymkanov/fastapi-best-practices)
- [12-Factor App](https://12factor.net/)
- [Python Logging Best Practices](https://docs.python-guide.org/writing/logging/)

### Exemplos

- [FastAPI Boilerplate](https://github.com/tiangolo/full-stack-fastapi-template)
- [FastAPI Production](https://github.com/testdrivenio/fastapi-production)

---

## 🚀 Próximo Passo

Estrutura core está pronta! 🎉

**Próximo:** [05-API-PROJECTS.md](05-API-PROJECTS.md) - Implementar CRUD de Projetos

---

**Tempo gasto:** ~3-4 horas
**Próxima sessão:** CRUD de Projetos
