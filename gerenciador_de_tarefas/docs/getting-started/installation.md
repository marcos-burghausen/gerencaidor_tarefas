# Instalação

Este guia detalha como instalar e configurar o Task History Hub pela primeira vez.

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Docker** (versão 20.10 ou superior)
- **Docker Compose** (versão 2.0 ou superior)
- **Git** (para clonar o repositório)

### Verificando as dependências

```bash
# Verificar Docker
docker --version
# Saída esperada: Docker version 20.10.x ou superior

# Verificar Docker Compose
docker compose version
# Saída esperada: Docker Compose version v2.x.x ou superior

# Verificar Git
git --version
# Saída esperada: git version 2.x.x
```

## 📥 Obtendo o Código

### Opção 1: Clonar o repositório

```bash
git clone <url-do-repositorio> vikunja
cd vikunja
```

### Opção 2: Download direto

Se você já possui os arquivos, navegue até o diretório:

```bash
cd /pioneira/docker/My/vikunja
```

## 🐳 Estrutura do Docker

O projeto utiliza Docker Compose com três serviços:

```yaml
services:
  task-history-hub: # Aplicação principal
    ports: 3000 # Interface web

  docs: # Documentação MkDocs
    ports: 8000 # Documentação interativa
```

## 🚀 Primeira Inicialização

### 1. Build e Start

Execute o comando para construir e iniciar os containers:

```bash
docker compose up -d --build
```

!!! note "Tempo de Build"
O primeiro build pode levar de 1 a 3 minutos dependendo da sua conexão e hardware.

### 2. Verificar Status

Confirme que os containers estão rodando:

```bash
docker compose ps
```

Saída esperada:

```
NAME                IMAGE                           STATUS
task-history-hub    vikunja-task-history-hub        Up
task-history-docs   squidfunk/mkdocs-material       Up
```

### 3. Verificar Logs

Se houver problemas, verifique os logs:

```bash
# Logs do serviço principal
docker compose logs task-history-hub

# Seguir logs em tempo real
docker compose logs -f task-history-hub
```

### 4. Acessar a Aplicação

Abra seu navegador e acesse:

**Aplicação principal:**

```
http://localhost:3000
```

**Documentação:**

```
http://localhost:8000
```

Você deve ver a interface principal do Task History Hub e a documentação interativa.

## 📁 Estrutura de Diretórios

```
vikunja/
├── docker-compose.yml    # Configuração dos containers
├── Dockerfile            # Imagem do Node.js
├── package.json          # Dependências Node.js
├── server.js             # Servidor Express
├── db.js                 # Lógica do banco de dados
├── data/                 # Dados persistentes
│   └── task-history.db   # Banco SQLite (criado automaticamente)
├── public/               # Frontend
│   ├── index.html        # Interface principal
│   ├── app.js            # Lógica do frontend
│   ├── styles.css        # Estilos
│   └── vendor/           # Bibliotecas externas
├── docs/                 # Documentação MkDocs
└── mkdocs.yml            # Configuração MkDocs
```

## 🔧 Comandos Úteis

### Parar a aplicação

```bash
docker compose stop
```

### Reiniciar a aplicação

```bash
docker compose restart
```

### Reconstruir após mudanças

```bash
docker compose up -d --build
```

### Parar e remover containers

```bash
docker compose down
```

### Ver logs em tempo real

```bash
docker compose logs -f
```

## 🗄️ Dados Persistentes

Os dados são armazenados em:

```
./data/task-history.db
```

Este arquivo SQLite contém:

- ✅ Projetos
- ✅ Tasks e histórico de mudanças
- ✅ Entradas de tempo (time entries)
- ✅ Horas trabalhadas
- ✅ Notas e progressos
- ✅ Referências e documentos

!!! warning "Backup"
Faça backup regular do arquivo `data/task-history.db` para não perder seus dados!

## 🔍 Solução de Problemas

### Porta 3000 já em uso

Se a porta 3000 estiver ocupada, edite o `docker-compose.yml`:

```yaml
ports:
  - "3001:3000" # Mude 3001 para outra porta disponível
```

### Container não inicia

1. Verifique se não há erros no código:

   ```bash
   node --check server.js
   node --check db.js
   ```

2. Limpe containers antigos:
   ```bash
   docker compose down
   docker system prune -f
   docker compose up -d --build
   ```

### Banco de dados corrompido

Se o banco estiver com problemas, você pode recriá-lo:

```bash
# ATENÇÃO: Isso apaga todos os dados!
rm -f data/task-history.db
docker compose restart task-history-hub
```

## ✅ Próximos Passos

Agora que a aplicação está rodando, veja:

- [Primeira Execução](first-run.md) - Tour pela interface e criação de dados iniciais
- [Configuração](configuration.md) - Opções de customização
- [Gerenciamento de Tasks](../features/tasks.md) - Como usar as funcionalidades
