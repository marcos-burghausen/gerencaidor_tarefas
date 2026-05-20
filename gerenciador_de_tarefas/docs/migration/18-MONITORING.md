# Guia 18: Monitoring & Observability

## 📋 Índice

1. [Visão Geral](#visao-geral)
2. [ANTES DE COMEÇAR](#antes-de-comecar)
3. [Prometheus Metrics](#prometheus-metrics)
4. [Grafana Dashboards](#grafana-dashboards)
5. [Application Logging](#application-logging)
6. [Error Tracking (Sentry)](#error-tracking)
7. [Health Checks](#health-checks)
8. [Alerting](#alerting)
9. [Checklist](#checklist)

---

## 📊 Visão Geral

### Observability Stack:

```
┌──────────────────────────────────────────────┐
│  MONITORING & OBSERVABILITY                  │
├──────────────────────────────────────────────┤
│                                              │
│  1. Metrics (Prometheus)                     │
│     ├── HTTP requests (count, duration)      │
│     ├── Database queries                     │
│     ├── Cache hit rate                       │
│     └── Custom business metrics              │
│                                              │
│  2. Visualization (Grafana)                  │
│     ├── System dashboard                     │
│     ├── Application dashboard                │
│     └── Business metrics dashboard           │
│                                              │
│  3. Logging (Structured JSON)                │
│     ├── Application logs                     │
│     ├── Access logs                          │
│     └── Error logs                           │
│                                              │
│  4. Error Tracking (Sentry)                  │
│     ├── Exception capture                    │
│     ├── Performance monitoring               │
│     └── Release tracking                     │
│                                              │
│  5. Alerting                                 │
│     ├── High error rate                      │
│     ├── Slow response time                   │
│     ├── Database connection issues           │
│     └── Disk space warnings                  │
│                                              │
└──────────────────────────────────────────────┘
```

---

## 📚 ANTES DE COMEÇAR

**Documentação:**

- 📖 [Prometheus Docs](https://prometheus.io/docs/introduction/overview/)
- 📖 [Grafana Docs](https://grafana.com/docs/)
- 📖 [Sentry Python SDK](https://docs.sentry.io/platforms/python/)

**Vídeos:**

- 🎥 [Prometheus & Grafana Tutorial - 40min](https://www.youtube.com/watch?v=example)
- 🎥 [Application Monitoring Best Practices - 25min](https://www.youtube.com/watch?v=example)

---

## 📈 Prometheus Metrics

### Backend - Prometheus Integration

```bash
pip install prometheus-client prometheus-fastapi-instrumentator
```

Modifique `backend/app/main.py`:

```python
from prometheus_fastapi_instrumentator import Instrumentator
from prometheus_client import Counter, Histogram, Gauge

app = FastAPI()

# Instrumentar FastAPI automaticamente
Instrumentator().instrument(app).expose(app)

# Custom metrics
TIMER_STARTS = Counter(
    'timer_starts_total',
    'Total number of timer starts',
    ['user_id']
)

TIMER_DURATION = Histogram(
    'timer_duration_seconds',
    'Timer duration in seconds',
    ['user_id', 'task_id']
)

ACTIVE_USERS = Gauge(
    'active_users',
    'Number of users currently online'
)

DATABASE_QUERY_DURATION = Histogram(
    'database_query_duration_seconds',
    'Database query duration',
    ['operation', 'table']
)
```

### Usando Custom Metrics

No `timer.py`:

```python
from app.main import TIMER_STARTS, TIMER_DURATION

async def start_timer(self, user_id: int, task_id: int):
    # ... lógica existente ...

    # Incrementar métrica
    TIMER_STARTS.labels(user_id=str(user_id)).inc()

    return timer

async def stop_timer(self, user_id: int):
    # ... lógica existente ...

    # Registrar duração
    duration_seconds = time_entry.duration_minutes * 60
    TIMER_DURATION.labels(
        user_id=str(user_id),
        task_id=str(time_entry.task_id)
    ).observe(duration_seconds)

    return time_entry
```

### Prometheus Configuration

Crie `prometheus.yml`:

```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: "fastapi"
    static_configs:
      - targets: ["backend:8000"]
    metrics_path: "/metrics"

  - job_name: "postgres"
    static_configs:
      - targets: ["postgres-exporter:9187"]

  - job_name: "redis"
    static_configs:
      - targets: ["redis-exporter:9121"]

  - job_name: "node"
    static_configs:
      - targets: ["node-exporter:9100"]
```

---

## 📊 Grafana Dashboards

### Docker Compose

Adicione no `docker-compose.yml`:

```yaml
services:
  # ... serviços existentes ...

  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    ports:
      - "9090:9090"
    command:
      - "--config.file=/etc/prometheus/prometheus.yml"
      - "--storage.tsdb.path=/prometheus"

  grafana:
    image: grafana/grafana:latest
    volumes:
      - grafana_data:/var/lib/grafana
      - ./grafana/provisioning:/etc/grafana/provisioning
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
      - GF_USERS_ALLOW_SIGN_UP=false
    depends_on:
      - prometheus

volumes:
  prometheus_data:
  grafana_data:
```

### Grafana Dashboard JSON

Crie `grafana/provisioning/dashboards/app-dashboard.json`:

```json
{
  "dashboard": {
    "title": "Task History Hub - Application Metrics",
    "panels": [
      {
        "title": "Request Rate",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])"
          }
        ],
        "type": "graph"
      },
      {
        "title": "Response Time (p95)",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))"
          }
        ],
        "type": "graph"
      },
      {
        "title": "Error Rate",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m])"
          }
        ],
        "type": "graph"
      },
      {
        "title": "Active Timers",
        "targets": [
          {
            "expr": "sum(timer_active)"
          }
        ],
        "type": "stat"
      },
      {
        "title": "Database Connection Pool",
        "targets": [
          {
            "expr": "pg_stat_activity_count"
          }
        ],
        "type": "gauge"
      }
    ]
  }
}
```

---

## 📝 Application Logging

### Structured Logging

Modifique `backend/app/core/logging.py`:

```python
import logging
import json
from datetime import datetime
from typing import Any, Dict

class JSONFormatter(logging.Formatter):
    """Custom JSON formatter for structured logging"""

    def format(self, record: logging.LogRecord) -> str:
        log_data: Dict[str, Any] = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
        }

        # Add extra fields
        if hasattr(record, 'user_id'):
            log_data['user_id'] = record.user_id

        if hasattr(record, 'request_id'):
            log_data['request_id'] = record.request_id

        if record.exc_info:
            log_data['exception'] = self.formatException(record.exc_info)

        return json.dumps(log_data)


# Configure logging
def setup_logging():
    """Setup application logging"""
    logger = logging.getLogger("app")
    logger.setLevel(logging.INFO)

    handler = logging.StreamHandler()
    handler.setFormatter(JSONFormatter())
    logger.addHandler(handler)

    return logger


logger = setup_logging()
```

### Usage

```python
from app.core.logging import logger

# Simple log
logger.info("Timer started", extra={
    'user_id': user_id,
    'task_id': task_id,
    'request_id': request.state.request_id
})

# Error log
try:
    # ... code ...
except Exception as e:
    logger.error("Failed to start timer", exc_info=True, extra={
        'user_id': user_id,
        'error': str(e)
    })
```

---

## 🐛 Error Tracking (Sentry)

### Backend Integration

```bash
pip install sentry-sdk[fastapi]
```

Modifique `backend/app/main.py`:

```python
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration
from sentry_sdk.integrations.sqlalchemy import SqlalchemyIntegration

sentry_sdk.init(
    dsn=settings.SENTRY_DSN,
    integrations=[
        FastApiIntegration(),
        SqlalchemyIntegration(),
    ],
    environment=settings.ENVIRONMENT,  # dev, staging, production
    traces_sample_rate=0.1,  # 10% of transactions
    profiles_sample_rate=0.1,
    release=settings.APP_VERSION,
)

app = FastAPI()
```

### Frontend Integration

```bash
npm install @sentry/react @sentry/tracing
```

Modifique `frontend/src/main.tsx`:

```typescript
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [new BrowserTracing()],
  environment: import.meta.env.MODE,
  tracesSampleRate: 0.1,
  release: import.meta.env.VITE_APP_VERSION,
});

// Wrap App with Sentry
const SentryApp = Sentry.withProfiler(App);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SentryApp />
  </React.StrictMode>
);
```

### Custom Error Capture

```typescript
import * as Sentry from "@sentry/react";

try {
  // ... código ...
} catch (error) {
  Sentry.captureException(error, {
    tags: {
      component: "TaskForm",
      action: "submit",
    },
    extra: {
      taskId: taskId,
      userId: userId,
    },
  });
}
```

---

## 💚 Health Checks

### Backend Health Endpoint

Já criado no Guia 03, mas expandir:

```python
from sqlalchemy import text

@router.get("/health")
async def health_check(db: AsyncSession = Depends(get_db)):
    """
    Health check endpoint com verificações detalhadas
    """
    health_status = {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "checks": {}
    }

    # Database check
    try:
        result = await db.execute(text("SELECT 1"))
        health_status["checks"]["database"] = {
            "status": "healthy",
            "latency_ms": 0  # measure actual latency
        }
    except Exception as e:
        health_status["status"] = "unhealthy"
        health_status["checks"]["database"] = {
            "status": "unhealthy",
            "error": str(e)
        }

    # Redis check (se usar)
    try:
        # redis.ping()
        health_status["checks"]["redis"] = {"status": "healthy"}
    except:
        health_status["checks"]["redis"] = {"status": "unhealthy"}

    return health_status
```

### Docker Health Check

No `Dockerfile`:

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1
```

---

## 🚨 Alerting

### Prometheus Alert Rules

Crie `prometheus/alert.rules.yml`:

```yaml
groups:
  - name: application_alerts
    interval: 30s
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value }} errors/sec"

      - alert: SlowResponseTime
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 2
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Slow response time"
          description: "95th percentile is {{ $value }} seconds"

      - alert: DatabaseConnectionHigh
        expr: pg_stat_activity_count > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High database connections"
          description: "{{ $value }} active connections"

      - alert: DiskSpaceLow
        expr: (node_filesystem_avail_bytes / node_filesystem_size_bytes) < 0.1
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Low disk space"
          description: "Only {{ $value }}% disk space available"
```

### Alertmanager Configuration

Crie `alertmanager.yml`:

```yaml
global:
  slack_api_url: "YOUR_SLACK_WEBHOOK_URL"

route:
  group_by: ["alertname"]
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: "slack-notifications"

receivers:
  - name: "slack-notifications"
    slack_configs:
      - channel: "#alerts"
        title: "{{ .GroupLabels.alertname }}"
        text: '{{ range .Alerts }}{{ .Annotations.summary }}\n{{ .Annotations.description }}{{ end }}'
```

---

## ✅ Checklist

### Metrics

- [ ] Prometheus instalado e configurado
- [ ] Custom metrics definidas
- [ ] Exporters configurados (postgres, redis, node)
- [ ] Metrics endpoint `/metrics` exposto

### Visualization

- [ ] Grafana instalado
- [ ] Datasource Prometheus configurado
- [ ] Dashboards criados:
  - [ ] System metrics
  - [ ] Application metrics
  - [ ] Business metrics
- [ ] Dashboards salvos como código

### Logging

- [ ] Structured logging (JSON format)
- [ ] Log levels configurados
- [ ] Request ID tracking
- [ ] Log rotation configurado

### Error Tracking

- [ ] Sentry configurado (backend + frontend)
- [ ] Release tracking
- [ ] Source maps uploaded (frontend)
- [ ] Custom context adicionado

### Health Checks

- [ ] Endpoint `/health` implementado
- [ ] Database check
- [ ] External services check
- [ ] Docker HEALTHCHECK configurado

### Alerting

- [ ] Alert rules definidas
- [ ] Alertmanager configurado
- [ ] Slack/Email notifications
- [ ] On-call rotation (opcional)

---

**Tempo Estimado:** 8-10 horas  
**Dificuldade:** ⭐⭐⭐⭐ Avançada  
**Pré-requisitos:** Guia 16 (Docker), 17 (CI/CD)
