# Guia 16: Docker e Docker Compose (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

1. Criar Dockerfile para backend (multi-stage)
2. Criar Dockerfile para frontend (multi-stage)
3. Configurar docker-compose.yml completo
4. Configurar volumes e networks
5. Criar scripts de inicialização
6. Configurar hot-reload para desenvolvimento
7. Preparar para produção

**Tempo estimado:** 4-5 horas
**Dificuldade:** Média-Alta

---

## 📚 ANTES DE COMEÇAR - Estude Isto

### Docker Basics (1 hora) ⭐⭐⭐

- [Docker Get Started](https://docs.docker.com/get-started/)
- [Dockerfile Best Practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Multi-stage Builds](https://docs.docker.com/build/building/multi-stage/)

### Docker Compose (45 min) ⭐⭐

- [Docker Compose Overview](https://docs.docker.com/compose/)
- [Compose File Reference](https://docs.docker.com/compose/compose-file/)

### Docker for Python (30 min)

- [Docker Python Best Practices](https://pythonspeed.com/articles/dockerizing-python-is-hard/)
- [FastAPI Docker](https://fastapi.tiangolo.com/deployment/docker/)

### Docker for React (30 min)

- [Docker React App](https://mherman.org/blog/dockerizing-a-react-app/)
- [Nginx for React](https://www.docker.com/blog/how-to-use-the-official-nginx-docker-image/)

**📹 Vídeos Recomendados:**

- [Docker Tutorial for Beginners](https://www.youtube.com/watch?v=fqMOX6JJhGo) (3 hours)
- [Docker Compose Tutorial](https://www.youtube.com/watch?v=DM65_JyGxCo) (45 min)

---

## 🐳 Etapa 1: Dockerfile para Backend

### 1.1 Criar backend/Dockerfile

```dockerfile
# Multi-stage build for FastAPI backend
# Stage 1: Builder
FROM python:3.11-slim as builder

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

# Stage 2: Runtime
FROM python:3.11-slim

WORKDIR /app

# Install runtime dependencies
RUN apt-get update && apt-get install -y \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Create non-root user
RUN useradd -m -u 1000 appuser && chown -R appuser:appuser /app

# Copy Python packages from builder
COPY --from=builder /root/.local /home/appuser/.local

# Copy application code
COPY --chown=appuser:appuser . .

# Switch to non-root user
USER appuser

# Add local bin to PATH
ENV PATH=/home/appuser/.local/bin:$PATH

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8000/health')"

# Start application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 1.2 Criar backend/Dockerfile.dev (para desenvolvimento)

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt requirements-dev.txt ./
RUN pip install --no-cache-dir -r requirements.txt -r requirements-dev.txt

# Expose port
EXPOSE 8000

# Start with hot reload
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
```

### 1.3 Criar backend/.dockerignore

```
__pycache__
*.pyc
*.pyo
*.pyd
.Python
env/
venv/
.venv
pip-log.txt
pip-delete-this-directory.txt
.tox/
.coverage
.coverage.*
.cache
nosetests.xml
coverage.xml
*.cover
*.log
.git
.gitignore
.pytest_cache
.mypy_cache
htmlcov/
dist/
build/
*.egg-info/
.DS_Store
```

---

## 🐳 Etapa 2: Dockerfile para Frontend

### 2.1 Criar frontend/Dockerfile

```dockerfile
# Multi-stage build for React frontend
# Stage 1: Build
FROM node:18-alpine as build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build application
RUN npm run build

# Stage 2: Nginx
FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost/health || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

### 2.2 Criar frontend/Dockerfile.dev

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Expose Vite port
EXPOSE 5173

# Start dev server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

### 2.3 Criar frontend/nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json application/javascript;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API proxy (opcional, se frontend e backend no mesmo domínio)
    location /api {
        proxy_pass http://backend:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }

    # SPA fallback - all routes to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 2.4 Criar frontend/.dockerignore

```
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.env.local
.vscode
dist
coverage
.DS_Store
```

---

## 🐳 Etapa 3: Docker Compose Completo

### 3.1 Criar docker-compose.yml (Produção)

```yaml
version: "3.8"

services:
  # PostgreSQL Database
  db:
    image: postgres:15-alpine
    container_name: taskhistory-db
    restart: always
    environment:
      POSTGRES_USER: ${DB_USER:-taskuser}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-taskpass}
      POSTGRES_DB: ${DB_NAME:-taskhistory}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./infrastructure/docker/init-db.sh:/docker-entrypoint-initdb.d/init-db.sh
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER:-taskuser}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - taskhistory-network

  # Redis (for caching and WebSocket)
  redis:
    image: redis:7-alpine
    container_name: taskhistory-redis
    restart: always
    command: redis-server --appendonly yes
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - taskhistory-network

  # FastAPI Backend
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: taskhistory-backend
    restart: always
    environment:
      DATABASE_URL: postgresql+asyncpg://${DB_USER:-taskuser}:${DB_PASSWORD:-taskpass}@db:5432/${DB_NAME:-taskhistory}
      REDIS_URL: redis://redis:6379/0
      SECRET_KEY: ${SECRET_KEY}
      DEBUG: ${DEBUG:-false}
      ENVIRONMENT: ${ENVIRONMENT:-production}
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend/uploads:/app/uploads
      - ./backend/logs:/app/logs
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    networks:
      - taskhistory-network

  # React Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: taskhistory-frontend
    restart: always
    ports:
      - "80:80"
    depends_on:
      - backend
    healthcheck:
      test:
        [
          "CMD",
          "wget",
          "--quiet",
          "--tries=1",
          "--spider",
          "http://localhost/health",
        ]
      interval: 30s
      timeout: 10s
      retries: 3
    networks:
      - taskhistory-network

  # MkDocs Documentation (opcional)
  docs:
    image: squidfunk/mkdocs-material:latest
    container_name: taskhistory-docs
    restart: always
    ports:
      - "8001:8000"
    volumes:
      - ./docs:/docs
    command: serve --dev-addr=0.0.0.0:8000
    networks:
      - taskhistory-network

volumes:
  postgres_data:
    driver: local
  redis_data:
    driver: local

networks:
  taskhistory-network:
    driver: bridge
```

### 3.2 Criar docker-compose.dev.yml (Desenvolvimento)

```yaml
version: "3.8"

services:
  db:
    image: postgres:15-alpine
    container_name: taskhistory-db-dev
    environment:
      POSTGRES_USER: taskuser
      POSTGRES_PASSWORD: taskpass
      POSTGRES_DB: taskhistory
    ports:
      - "5432:5432"
    volumes:
      - postgres_data_dev:/var/lib/postgresql/data
    networks:
      - taskhistory-dev

  redis:
    image: redis:7-alpine
    container_name: taskhistory-redis-dev
    ports:
      - "6379:6379"
    volumes:
      - redis_data_dev:/data
    networks:
      - taskhistory-dev

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    container_name: taskhistory-backend-dev
    environment:
      DATABASE_URL: postgresql+asyncpg://taskuser:taskpass@db:5432/taskhistory
      REDIS_URL: redis://redis:6379/0
      SECRET_KEY: dev-secret-key-change-in-production
      DEBUG: true
      ENVIRONMENT: development
      LOG_LEVEL: DEBUG
    ports:
      - "8000:8000"
    depends_on:
      - db
      - redis
    volumes:
      - ./backend:/app
      - ./backend/uploads:/app/uploads
    networks:
      - taskhistory-dev

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    container_name: taskhistory-frontend-dev
    environment:
      VITE_API_BASE_URL: http://localhost:8000
    ports:
      - "5173:5173"
    depends_on:
      - backend
    volumes:
      - ./frontend:/app
      - /app/node_modules
    networks:
      - taskhistory-dev

  docs:
    image: squidfunk/mkdocs-material:latest
    container_name: taskhistory-docs-dev
    ports:
      - "8001:8000"
    volumes:
      - ./docs:/docs
    command: serve --dev-addr=0.0.0.0:8000
    networks:
      - taskhistory-dev

volumes:
  postgres_data_dev:
  redis_data_dev:

networks:
  taskhistory-dev:
    driver: bridge
```

---

## 📜 Etapa 4: Scripts de Gerenciamento

### 4.1 Criar scripts/docker-dev.sh

```bash
#!/bin/bash
# Development environment management script

set -e

case "$1" in
  start)
    echo "🚀 Starting development environment..."
    docker-compose -f docker-compose.dev.yml up -d
    echo "✅ Development environment started!"
    echo "📊 Backend: http://localhost:8000"
    echo "🌐 Frontend: http://localhost:5173"
    echo "📚 Docs: http://localhost:8001"
    ;;

  stop)
    echo "🛑 Stopping development environment..."
    docker-compose -f docker-compose.dev.yml down
    echo "✅ Development environment stopped!"
    ;;

  restart)
    echo "🔄 Restarting development environment..."
    docker-compose -f docker-compose.dev.yml restart
    echo "✅ Development environment restarted!"
    ;;

  logs)
    docker-compose -f docker-compose.dev.yml logs -f "${2:-}"
    ;;

  shell)
    service="${2:-backend}"
    docker-compose -f docker-compose.dev.yml exec "$service" /bin/sh
    ;;

  migrate)
    echo "🔄 Running database migrations..."
    docker-compose -f docker-compose.dev.yml exec backend alembic upgrade head
    echo "✅ Migrations complete!"
    ;;

  seed)
    echo "🌱 Seeding database..."
    docker-compose -f docker-compose.dev.yml exec backend python scripts/seed_database.py
    echo "✅ Database seeded!"
    ;;

  test)
    service="${2:-backend}"
    if [ "$service" = "backend" ]; then
      docker-compose -f docker-compose.dev.yml exec backend pytest "${@:3}"
    else
      docker-compose -f docker-compose.dev.yml exec frontend npm test "${@:3}"
    fi
    ;;

  clean)
    echo "🧹 Cleaning up..."
    docker-compose -f docker-compose.dev.yml down -v
    echo "✅ Cleanup complete!"
    ;;

  rebuild)
    echo "🔨 Rebuilding containers..."
    docker-compose -f docker-compose.dev.yml build --no-cache
    echo "✅ Rebuild complete!"
    ;;

  *)
    echo "Usage: $0 {start|stop|restart|logs|shell|migrate|seed|test|clean|rebuild}"
    echo ""
    echo "Commands:"
    echo "  start     - Start development environment"
    echo "  stop      - Stop development environment"
    echo "  restart   - Restart all services"
    echo "  logs      - View logs (optional: service name)"
    echo "  shell     - Open shell in container (optional: service name)"
    echo "  migrate   - Run database migrations"
    echo "  seed      - Seed database with test data"
    echo "  test      - Run tests (optional: backend|frontend)"
    echo "  clean     - Remove all containers and volumes"
    echo "  rebuild   - Rebuild all containers from scratch"
    exit 1
    ;;
esac
```

### 4.2 Tornar script executável

```bash
chmod +x scripts/docker-dev.sh
```

---

## 🚀 Etapa 5: Criar .env de Exemplo

### 5.1 Criar .env.example

```bash
# Database
DB_USER=taskuser
DB_PASSWORD=taskpass
DB_NAME=taskhistory

# Backend
SECRET_KEY=your-super-secret-key-change-this-in-production
DEBUG=false
ENVIRONMENT=production
LOG_LEVEL=INFO

# API
API_V1_PREFIX=/api/v1

# CORS
BACKEND_CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Redis
REDIS_URL=redis://redis:6379/0

# JWT
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Timezone
TIMEZONE=America/Sao_Paulo
```

---

## 🏃 Etapa 6: Usar Docker Compose

### 6.1 Desenvolvimento

```bash
# Copiar .env.example
cp .env.example .env

# Editar .env com suas configurações
nano .env

# Iniciar ambiente de desenvolvimento
./scripts/docker-dev.sh start

# Ver logs
./scripts/docker-dev.sh logs

# Ver logs de um serviço específico
./scripts/docker-dev.sh logs backend

# Rodar migrações
./scripts/docker-dev.sh migrate

# Popular banco com dados de teste
./scripts/docker-dev.sh seed

# Abrir shell no backend
./scripts/docker-dev.sh shell backend

# Rodar testes
./scripts/docker-dev.sh test backend

# Parar ambiente
./scripts/docker-dev.sh stop
```

### 6.2 Produção

```bash
# Build imagens
docker-compose build

# Iniciar serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Ver status
docker-compose ps

# Parar serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v
```

---

## 🔧 Etapa 7: Health Checks e Monitoring

### 7.1 Criar infrastructure/docker/healthcheck.sh

```bash
#!/bin/sh
# Health check script for containers

set -e

# Check if service is responding
if curl -f http://localhost:${PORT:-8000}/health > /dev/null 2>&1; then
    echo "Service is healthy"
    exit 0
else
    echo "Service is unhealthy"
    exit 1
fi
```

### 7.2 Adicionar ao Dockerfile

```dockerfile
# Copy healthcheck script
COPY infrastructure/docker/healthcheck.sh /healthcheck.sh
RUN chmod +x /healthcheck.sh

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD /healthcheck.sh
```

---

## 📊 Etapa 8: Docker Compose Override (Opcional)

### 8.1 Criar docker-compose.override.yml (gitignored)

```yaml
version: "3.8"

services:
  backend:
    environment:
      DEBUG: true
      LOG_LEVEL: DEBUG
    volumes:
      - ./backend:/app

  frontend:
    volumes:
      - ./frontend/src:/app/src

  # Adicionar serviços de desenvolvimento
  adminer:
    image: adminer
    container_name: taskhistory-adminer
    restart: always
    ports:
      - "8080:8080"
    networks:
      - taskhistory-network
```

---

## ✅ Checklist de Conclusão

- [ ] Dockerfile backend criado (multi-stage)
- [ ] Dockerfile frontend criado (multi-stage)
- [ ] Dockerfiles de dev criados
- [ ] .dockerignore configurado
- [ ] nginx.conf para frontend
- [ ] docker-compose.yml completo
- [ ] docker-compose.dev.yml completo
- [ ] Scripts de gerenciamento criados
- [ ] .env.example criado
- [ ] Health checks configurados
- [ ] Containers iniciando corretamente
- [ ] Comunicação entre serviços funcionando
- [ ] Volumes persistindo dados

---

## 🚀 Próximo Passo

Docker totalmente configurado! 🎉

**Próximo:** [17-CI-CD.md](17-CI-CD.md) - Configurar GitHub Actions

---

**Tempo gasto:** ~4-5 horas
**Próxima sessão:** CI/CD Pipeline
