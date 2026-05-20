# Troubleshooting

Soluções para problemas comuns durante o desenvolvimento.

## Backend não conecta (ERR_CONNECTION_REFUSED)

### Sintoma

```
Failed to load resource: net::ERR_CONNECTION_REFUSED
http://localhost:8001/api/v1/auth/login
```

### Diagnóstico

1. Verificar status dos containers:

```bash
cd gerenciado-de-tarefas-v2
docker compose ps
```

2. Se backend ou db não estiverem rodando, verificar logs:

```bash
docker compose logs backend --tail 50
docker compose logs db --tail 50
```

### Causas comuns

#### 1. Conflito de porta do PostgreSQL (5432)

**Sintoma nos logs:**

```
Error: bind: address already in use
```

**Solução:** O `docker-compose.yml` já está configurado para usar porta `5433` no host. Se houver conflito, identifique o processo:

```bash
sudo lsof -i :5433
# ou
docker ps --filter "publish=5433"
```

**Alterar porta se necessário:**

```yaml
# docker-compose.yml
services:
  db:
    ports:
      - "5434:5432" # Trocar 5433 por outra porta disponível
```

#### 2. Database não existe

**Sintoma nos logs:**

```
database "th_user" does not exist
```

**Solução:** Recriar o banco de dados:

```bash
docker compose down -v  # Remove volumes
docker compose up -d    # Recria tudo
```

#### 3. Serviços não iniciaram

**Solução:** Forçar recriação:

```bash
docker compose down
docker compose up -d --build
```

### Validação

Após resolver, teste:

```bash
# 1. Backend health
curl http://localhost:8001/health
# Deve retornar: {"status":"ok"}

# 2. Verificar todos os serviços
docker compose ps
# Todos devem estar "Up"
```

## Frontend não carrega

### Sintoma

Página em branco ou erro 404 no navegador.

### Diagnóstico

```bash
docker compose logs frontend --tail 50
```

### Causas comuns

#### 1. Erro de build/compilação

**Solução:**

```bash
docker compose restart frontend
# Aguardar o Vite iniciar (~10s)
```

#### 2. Porta 5173 ocupada

**Verificar:**

```bash
sudo lsof -i :5173
```

**Alterar porta:**

```yaml
# docker-compose.yml
services:
  frontend:
    ports:
      - "5174:5173" # Trocar porta do host
```

## Problemas de autenticação

### Token inválido ou expirado

**Sintoma:** Redirecionamento constante para login.

**Solução:** Limpar storage do navegador:

```javascript
// No console do navegador (F12)
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### CORS errors

**Sintoma:**

```
Access to XMLHttpRequest blocked by CORS policy
```

**Verificar:** Backend deve ter CORS configurado para `http://localhost:5173`

```python
# backend/app/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Migrações do banco de dados

### Migration não aplicada

**Verificar:**

```bash
docker compose exec backend alembic current
```

**Aplicar migrations:**

```bash
docker compose exec backend alembic upgrade head
```

### Criar nova migration

```bash
docker compose exec backend alembic revision --autogenerate -m "descricao"
```

## Problemas de permissão

### Permission denied em volumes

**Sintoma:** Backend não consegue escrever em arquivos.

**Solução:** Ajustar permissões do diretório:

```bash
sudo chown -R $USER:$USER gerenciado-de-tarefas-v2
```

## Logs úteis

### Ver logs em tempo real

```bash
# Todos os serviços
docker compose logs -f

# Serviço específico
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

### Ver últimas linhas

```bash
docker compose logs backend --tail 100
```

## Reset completo

Se nada funcionar, reset total:

```bash
cd gerenciado-de-tarefas-v2

# 1. Parar tudo e remover volumes
docker compose down -v

# 2. Limpar imagens antigas (opcional)
docker compose rm -f

# 3. Rebuild completo
docker compose build --no-cache

# 4. Iniciar
docker compose up -d

# 5. Aplicar migrations
docker compose exec backend alembic upgrade head

# 6. Verificar
docker compose ps
curl http://localhost:8001/health
```

## Recursos adicionais

- [Docker Compose docs](https://docs.docker.com/compose/)
- [FastAPI docs](https://fastapi.tiangolo.com/)
- [Vite troubleshooting](https://vitejs.dev/guide/troubleshooting.html)

## Reportar problemas

Se o problema persistir:

1. Coletar logs: `docker compose logs > logs.txt`
2. Verificar `docker compose ps`
3. Documentar passos para reproduzir
4. Verificar se é problema conhecido na documentação
