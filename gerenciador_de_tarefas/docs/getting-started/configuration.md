# Configuração

Opções de configuração e personalização do Task History Hub.

## 🐳 Docker Compose

### Arquivo docker-compose.yml

```yaml
services:
  task-history-hub:
    build: .
    container_name: task-history-hub
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
    restart: unless-stopped

  docs:
    image: squidfunk/mkdocs-material:latest
    container_name: task-history-docs
    ports:
      - "8000:8000"
    volumes:
      - .:/docs
    command: serve --dev-addr=0.0.0.0:8000
    restart: unless-stopped
```

### Personalizações Comuns

#### Mudar Porta da Aplicação

```yaml
# Aplicação
ports:
  - "8080:3000" # Acesse em localhost:8080
```

#### Mudar Porta da Documentação

```yaml
# Documentação
ports:
  - "9000:8000" # Acesse em localhost:9000
```

#### Desabilitar Documentação

Se não quiser subir a documentação, comente o serviço:

```yaml
# Remova ou comente estas linhas:
# docs:
#   image: squidfunk/mkdocs-material:latest
#   ...
```

#### Adicionar Variáveis de Ambiente

```yaml
environment:
  - TZ=America/Sao_Paulo
  - NODE_ENV=production
```

## 🗄️ Banco de Dados

### Localização

```
./data/task-history.db
```

### Backup

**Manual:**

```bash
cp data/task-history.db data/backup-$(date +%Y%m%d).db
```

**Automático (cron):**

```bash
# Adicione ao crontab: crontab -e
0 2 * * * cd /pioneira/docker/My/vikunja && cp data/task-history.db data/backup-$(date +%Y%m%d).db
```

### Restaurar Backup

```bash
docker compose stop task-history-hub
cp data/backup-20260515.db data/task-history.db
docker compose start task-history-hub
```

## 🌍 Timezone

O sistema usa UTC-3 (horário de Brasília) por padrão.

Para alterar, edite `db.js`:

```javascript
const timezoneOffset = -3; // UTC-3 (Brasília)
// Mude para:
// const timezoneOffset = 0;  // UTC
// const timezoneOffset = -5; // EST
```

## 🎨 Personalização Visual

### Cores do Tema

Edite `public/styles.css`:

```css
:root {
  --accent: #3b82f6; /* Cor principal */
  --accent-deep: #2563eb; /* Cor secundária */
  --teal: #14b8a6; /* Cor de destaque */
}
```

### Cores das Horas Trabalhadas

```css
:root {
  --work-hours-worked: #10b981; /* Verde para trabalhado */
  --work-hours-not-worked: rgba(
    255,
    255,
    255,
    0.1
  ); /* Cinza para não trabalhado */
}
```

## ⚙️ Configurações Avançadas

### Limite de Conexões

Edite `server.js` para ajustar o pool de conexões do SQLite:

```javascript
// Configurações padrão do better-sqlite3
const db = new Database("./data/task-history.db", {
  readonly: false,
  fileMustExist: false,
  timeout: 5000,
  verbose: console.log, // Ative para debug
});
```

### Log Level

Para mais detalhes nos logs:

```bash
docker compose logs -f task-history-hub
```

Ou edite `server.js` para adicionar logs:

```javascript
// Adicione após imports
if (process.env.NODE_ENV !== "production") {
  console.log("Debug mode enabled");
}
```

## 🔒 Segurança

!!! warning "Produção"
Para uso em produção, considere:

    - ✅ Adicionar autenticação
    - ✅ Usar HTTPS (proxy reverso)
    - ✅ Limitar acesso por IP
    - ✅ Backups automáticos
    - ✅ Monitoramento

### NGINX Reverse Proxy

Exemplo de configuração:

```nginx
server {
    listen 80;
    server_name tasks.example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 📊 Performance

### Otimizações do SQLite

Já aplicadas em `db.js`:

```javascript
db.pragma("journal_mode = WAL"); // Write-Ahead Logging
db.pragma("foreign_keys = ON"); // Integridade referencial
db.pragma("synchronous = NORMAL"); // Balance performance/durability
```

### Limpeza de Dados Antigos

Para remover tasks antigas:

```sql
-- Execute manualmente no SQLite
DELETE FROM tasks WHERE status = 'done' AND updated_at < date('now', '-90 days');
```

## 🔄 Atualizações

### Atualizar Código

```bash
git pull origin main
docker compose up -d --build
```

### Migrações de Banco

O sistema cria tabelas automaticamente na primeira execução.

Para adicionar novas features, edite `db.js` na função `init()`.

## 📝 Logs

### Ver Logs

```bash
# Todos os logs
docker compose logs

# Últimas 100 linhas
docker compose logs --tail=100

# Seguir em tempo real
docker compose logs -f

# Apenas serviço principal
docker compose logs -f task-history-hub
```

### Logs de Erro

Erros do Node.js aparecem em:

```bash
docker compose logs task-history-hub | grep "Error"
```

## 🆘 Troubleshooting

### Container não inicia

```bash
# Verificar erros
docker compose logs task-history-hub

# Verificar sintaxe
node --check server.js
node --check db.js
```

### Banco de dados locked

```bash
# Parar container
docker compose stop task-history-hub

# Verificar processos usando o arquivo
lsof data/task-history.db

# Reiniciar
docker compose start task-history-hub
```

### Reset completo

```bash
# ATENÇÃO: Apaga todos os dados!
docker compose down
rm -f data/task-history.db
docker compose up -d --build
```

## 🔗 Recursos

- [Docker Documentation](https://docs.docker.com/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
