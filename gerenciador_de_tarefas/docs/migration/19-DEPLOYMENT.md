# Guia 19: Production Deployment

## 📋 Índice

1. [Visão Geral](#visao-geral)
2. [ANTES DE COMEÇAR](#antes-de-comecar)
3. [Server Setup](#server-setup)
4. [Domain & SSL](#domain-ssl)
5. [Docker Compose Production](#docker-compose-production)
6. [Nginx Configuration](#nginx-configuration)
7. [Database Migration](#database-migration)
8. [Environment Variables](#environment-variables)
9. [Backup Strategy](#backup-strategy)
10. [Monitoring Setup](#monitoring-setup)
11. [Troubleshooting](#troubleshooting)
12. [Checklist](#checklist)

---

## 📊 Visão Geral

### Production Architecture:

```
┌─────────────────────────────────────────────────┐
│  PRODUCTION DEPLOYMENT                          │
├─────────────────────────────────────────────────┤
│                                                 │
│  Internet                                       │
│      ↓                                          │
│  Cloudflare (DNS + CDN)                         │
│      ↓                                          │
│  VPS/Server (Ubuntu 22.04)                      │
│      ├── Nginx (Reverse Proxy + SSL)            │
│      ├── Docker Compose                         │
│      │   ├── Backend (FastAPI)                  │
│      │   ├── Frontend (React + Nginx)           │
│      │   ├── PostgreSQL 15                      │
│      │   ├── Redis (Cache)                      │
│      │   ├── Prometheus (Metrics)               │
│      │   └── Grafana (Dashboards)               │
│      ├── Certbot (SSL Renewal)                  │
│      └── Backup Scripts                         │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 📚 ANTES DE COMEÇAR

**Documentação:**

- 📖 [Docker Production Guide](https://docs.docker.com/config/containers/start-containers-automatically/)
- 📖 [Nginx Best Practices](https://www.nginx.com/blog/nginx-caching-guide/)
- 📖 [Let's Encrypt Certbot](https://certbot.eff.org/)

**Vídeos:**

- 🎥 [Deploy FastAPI to Production - 30min](https://www.youtube.com/watch?v=example)
- 🎥 [Docker Compose Production Setup - 25min](https://www.youtube.com/watch?v=example)

---

## 🖥️ Server Setup

### Escolha do Provider

**Recomendados:**

- **DigitalOcean** - $12/mês (2GB RAM, 50GB SSD)
- **Hetzner** - €4.51/mês (4GB RAM, 40GB SSD)
- **AWS Lightsail** - $10/mês (2GB RAM, 60GB SSD)
- **Linode** - $12/mês (2GB RAM, 50GB SSD)

### Especificações Mínimas

```
CPU: 2 vCPUs
RAM: 2GB (recomendado 4GB)
Storage: 50GB SSD
OS: Ubuntu 22.04 LTS
```

### Initial Setup

```bash
# 1. Atualizar sistema
sudo apt update && sudo apt upgrade -y

# 2. Instalar dependências
sudo apt install -y \
    curl \
    git \
    ufw \
    fail2ban \
    htop \
    unzip

# 3. Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# 4. Instalar Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 5. Configurar Firewall
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# 6. Configurar Fail2ban (proteção contra brute force)
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### SSH Security

```bash
# Editar configuração SSH
sudo nano /etc/ssh/sshd_config

# Configurações recomendadas:
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes

# Restart SSH
sudo systemctl restart sshd
```

---

## 🌐 Domain & SSL

### Domain Setup

1. **Comprar domínio** (Namecheap, GoDaddy, etc)
2. **Configurar DNS**:

```
Type    Name        Value               TTL
A       @           YOUR_SERVER_IP      3600
A       www         YOUR_SERVER_IP      3600
CNAME   api         @                   3600
```

### SSL Certificate (Let's Encrypt)

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obter certificado
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Testar auto-renewal
sudo certbot renew --dry-run

# Auto-renewal já está configurado via systemd timer
```

---

## 🐳 Docker Compose Production

Crie `docker-compose.prod.yml`:

```yaml
version: "3.8"

services:
  # Backend (FastAPI)
  backend:
    image: ghcr.io/your-username/task-hub-backend:latest
    container_name: task-hub-backend
    restart: unless-stopped
    env_file:
      - .env.production
    depends_on:
      - db
      - redis
    networks:
      - app-network
    volumes:
      - ./logs/backend:/app/logs
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  # Frontend (React + Nginx)
  frontend:
    image: ghcr.io/your-username/task-hub-frontend:latest
    container_name: task-hub-frontend
    restart: unless-stopped
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:80"]
      interval: 30s
      timeout: 10s
      retries: 3

  # PostgreSQL
  db:
    image: postgres:15-alpine
    container_name: task-hub-db
    restart: unless-stopped
    env_file:
      - .env.production
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    networks:
      - app-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5
    # Não expor porta externamente por segurança
    # ports:
    #   - "5432:5432"

  # Redis (Cache)
  redis:
    image: redis:7-alpine
    container_name: task-hub-redis
    restart: unless-stopped
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Nginx (Reverse Proxy)
  nginx:
    image: nginx:alpine
    container_name: task-hub-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/sites-enabled:/etc/nginx/sites-enabled:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - ./logs/nginx:/var/log/nginx
    depends_on:
      - backend
      - frontend
    networks:
      - app-network

  # Prometheus (Metrics)
  prometheus:
    image: prom/prometheus:latest
    container_name: task-hub-prometheus
    restart: unless-stopped
    volumes:
      - ./prometheus/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prometheus_data:/prometheus
    networks:
      - app-network
    # Não expor externamente
    # ports:
    #   - "9090:9090"

  # Grafana (Dashboards)
  grafana:
    image: grafana/grafana:latest
    container_name: task-hub-grafana
    restart: unless-stopped
    env_file:
      - .env.production
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/provisioning:/etc/grafana/provisioning:ro
    networks:
      - app-network
    # Acessar via Nginx reverse proxy
    # ports:
    #   - "3001:3000"

networks:
  app-network:
    driver: bridge

volumes:
  postgres_data:
    driver: local
  redis_data:
    driver: local
  prometheus_data:
    driver: local
  grafana_data:
    driver: local
```

---

## ⚙️ Nginx Configuration

Crie `nginx/sites-enabled/task-hub.conf`:

```nginx
# Rate limiting
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=login_limit:10m rate=5r/m;

# Upstream backends
upstream backend {
    server backend:8000 max_fails=3 fail_timeout=30s;
}

upstream frontend {
    server frontend:80;
}

# HTTP -> HTTPS redirect
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com api.yourdomain.com;

    # Certbot challenge
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    # Redirect all HTTP to HTTPS
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# Main App (Frontend)
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json application/xml+rss;

    # Frontend (SPA)
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # SPA routing (fallback to index.html)
        try_files $uri $uri/ /index.html;
    }

    # Static assets caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://frontend;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# API Backend
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;

    # API Endpoints
    location / {
        # Rate limiting
        limit_req zone=api_limit burst=20 nodelay;

        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Login endpoint (stricter rate limit)
    location /api/auth/login {
        limit_req zone=login_limit burst=3 nodelay;

        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # WebSocket
    location /api/ws {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;

        # WebSocket timeouts
        proxy_connect_timeout 7d;
        proxy_send_timeout 7d;
        proxy_read_timeout 7d;
    }

    # Health check (não rate limit)
    location /health {
        proxy_pass http://backend;
        access_log off;
    }
}
```

---

## 🗄️ Database Migration

### Deploy Script

Crie `deploy.sh`:

```bash
#!/bin/bash

set -e  # Exit on error

echo "🚀 Starting deployment..."

# 1. Pull latest images
echo "📦 Pulling latest Docker images..."
docker-compose -f docker-compose.prod.yml pull

# 2. Backup database antes de atualizar
echo "💾 Creating database backup..."
docker-compose -f docker-compose.prod.yml exec -T db pg_dump -U $POSTGRES_USER $POSTGRES_DB | gzip > backups/backup_$(date +%Y%m%d_%H%M%S).sql.gz

# 3. Stop containers
echo "⏸️  Stopping containers..."
docker-compose -f docker-compose.prod.yml down

# 4. Start new containers
echo "▶️  Starting new containers..."
docker-compose -f docker-compose.prod.yml up -d

# 5. Wait for database to be ready
echo "⏳ Waiting for database..."
sleep 10

# 6. Run database migrations
echo "🔄 Running database migrations..."
docker-compose -f docker-compose.prod.yml exec -T backend alembic upgrade head

# 7. Health check
echo "🏥 Running health check..."
sleep 5
curl -f http://localhost/health || exit 1

echo "✅ Deployment complete!"
```

Tornar executável:

```bash
chmod +x deploy.sh
```

---

## 🔐 Environment Variables

Crie `.env.production`:

```bash
# Application
APP_NAME="Task History Hub"
APP_VERSION="1.0.0"
ENVIRONMENT=production
DEBUG=false

# Security
SECRET_KEY=your-super-secret-key-here-generate-with-openssl
JWT_SECRET_KEY=another-secret-key-for-jwt
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com,api.yourdomain.com

# Database
POSTGRES_USER=taskHub
POSTGRES_PASSWORD=strong-password-here
POSTGRES_DB=task_hub_prod
DATABASE_URL=postgresql+asyncpg://taskHub:strong-password-here@db:5432/task_hub_prod

# Redis
REDIS_PASSWORD=redis-strong-password
REDIS_URL=redis://:redis-strong-password@redis:6379/0

# CORS
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Email (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@yourdomain.com

# Sentry
SENTRY_DSN=your-sentry-dsn

# Grafana
GF_SECURITY_ADMIN_PASSWORD=grafana-admin-password
```

**⚠️ IMPORTANTE:**

```bash
# Gerar SECRET_KEY segura
openssl rand -hex 32

# Proteger arquivo
chmod 600 .env.production
```

---

## 💾 Backup Strategy

### Automated Backup Script

Crie `scripts/backup.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/var/backups/task-hub"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

mkdir -p $BACKUP_DIR

# 1. Backup Database
echo "Backing up database..."
docker-compose -f docker-compose.prod.yml exec -T db pg_dump -U $POSTGRES_USER $POSTGRES_DB | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# 2. Backup volumes
echo "Backing up volumes..."
tar -czf $BACKUP_DIR/volumes_$DATE.tar.gz \
    -C /var/lib/docker/volumes \
    $(docker volume ls -q | grep task-hub)

# 3. Sync to S3 (opcional)
# aws s3 sync $BACKUP_DIR s3://your-bucket/backups/

# 4. Cleanup old backups
echo "Cleaning up old backups..."
find $BACKUP_DIR -name "*.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup complete: $DATE"
```

### Cron Job

```bash
# Editar crontab
crontab -e

# Backup diário às 3am
0 3 * * * /path/to/scripts/backup.sh >> /var/log/task-hub-backup.log 2>&1
```

---

## 📊 Monitoring Setup

### Uptime Monitoring

Recomendado: **UptimeRobot** (Free)

- https://uptimerobot.com
- Monitorar: https://yourdomain.com/health
- Alertas via email/Slack

### Log Aggregation

```bash
# Visualizar logs em tempo real
docker-compose -f docker-compose.prod.yml logs -f backend

# Últimas 100 linhas
docker-compose -f docker-compose.prod.yml logs --tail=100 backend

# Filtrar por erro
docker-compose -f docker-compose.prod.yml logs backend | grep ERROR
```

---

## 🔧 Troubleshooting

### Problema: Container não inicia

```bash
# Ver logs
docker-compose -f docker-compose.prod.yml logs backend

# Inspecionar container
docker inspect task-hub-backend

# Verificar health
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

### Problema: Database connection failed

```bash
# Verificar se database está rodando
docker-compose -f docker-compose.prod.yml exec db psql -U $POSTGRES_USER -d $POSTGRES_DB

# Ver logs do database
docker-compose -f docker-compose.prod.yml logs db

# Verificar conexões ativas
docker-compose -f docker-compose.prod.yml exec db psql -U $POSTGRES_USER -c "SELECT * FROM pg_stat_activity;"
```

### Problema: 502 Bad Gateway (Nginx)

```bash
# Verificar se backend está rodando
curl http://localhost:8000/health

# Ver logs Nginx
docker-compose -f docker-compose.prod.yml logs nginx

# Testar configuração Nginx
docker-compose -f docker-compose.prod.yml exec nginx nginx -t
```

---

## ✅ Checklist

### Pre-Deployment

- [ ] Server configurado (Ubuntu 22.04)
- [ ] Docker e Docker Compose instalados
- [ ] Firewall configurado (UFW)
- [ ] SSH hardening aplicado
- [ ] Domínio configurado
- [ ] SSL certificate obtido

### Deployment

- [ ] `.env.production` criado e protegido
- [ ] `docker-compose.prod.yml` configurado
- [ ] Nginx configurado
- [ ] Images buildadas e pushed
- [ ] Database migrated
- [ ] Health checks passando

### Post-Deployment

- [ ] Backup automático configurado
- [ ] Monitoring ativo (UptimeRobot)
- [ ] Alertas configurados
- [ ] Logs sendo coletados
- [ ] SSL auto-renewal funcionando
- [ ] Testes end-to-end em produção

### Security

- [ ] Secrets não commitados no git
- [ ] Rate limiting ativo
- [ ] HTTPS enforced
- [ ] Security headers configurados
- [ ] Database não exposta publicamente
- [ ] Fail2ban ativo

---

**Tempo Estimado:** 4-6 horas  
**Dificuldade:** ⭐⭐⭐⭐⭐ Expert  
**Pré-requisitos:** Todos guias anteriores
