# Task History Hub

Aplicacao original inspirada no objetivo de ter um gerenciador self-hosted de tasks com historico detalhado para usar em feedbacks e 1:1.

## 📚 Documentação Completa

Este projeto possui **documentação completa em português** usando MkDocs com Material theme.

### Visualizar Documentação

A documentação **sobe automaticamente** com o Docker Compose:

```bash
# Subir aplicação e documentação
docker compose up -d

# Acessar documentação em:
http://localhost:8000
```

**Alternativa (sem Docker):**

```bash
pip install -r requirements-docs.txt
mkdocs serve
```

A documentação inclui:

- Guia de instalação passo a passo
- Tutorial de primeiro uso
- Documentação completa de todas as funcionalidades
- Referência da API REST
- Arquitetura do sistema
- Schema do banco de dados

Para mais detalhes, veja [docs/README.md](docs/README.md).

## Desenvolvimento (modo hot-reload)

Para desenvolvimento com hot-reload via `nodemon` usando Docker Compose:

```bash
# a partir da pasta gerenciador_de_tarefas
docker compose -f docker-compose.dev.yml up

# ver logs em tempo real
docker compose -f docker-compose.dev.yml logs -f task-history-hub-dev
```

O `docker-compose.dev.yml` monta o código fonte e reinicia o servidor automaticamente ao detectar alterações.

## O que entrega

- Projetos para separar contextos de trabalho
- Tasks com status, prioridade, prazo e descricao
- Observacoes permanentes por task
- Diario de progresso por task
- Apontamento manual de tempo por intervalo
- Timer de trabalho com um bloco ativo por vez
- Historico detalhado de criacao, alteracao e notas
- Timeline recente para acompanhar o que mudou
- Relatorio por periodo para apoiar feedback com gestor
- Exportacao CSV das tasks
- Persistencia local em SQLite
- Subida rapida com Docker Compose

## Como subir

```bash
docker compose up -d
```

Depois acesse:

- **Aplicação:** http://localhost:3000
- **Documentação:** http://localhost:8000

## Estrutura

- `server.js`: API HTTP e servico dos arquivos estaticos
- `db.js`: schema SQLite, regras de historico e relatorios
- `public/`: interface web
- `data/`: banco persistido no host

## Observacoes

Esta implementacao nao reutiliza codigo do Vikunja. Ela cobre um escopo menor e focado em organizacao pessoal e historico util para consolidar entregas, mudancas e contexto.

## Uso rapido do tempo por task

- Use o botao de iniciar timer na task ativa.
- Ao trocar de task, inicie o timer da proxima task. O bloco anterior e encerrado automaticamente.
- Se precisar registrar tempo retroativo, use o formulario de lancamento manual com inicio e fim.
- O relatorio por periodo passa a consolidar tambem o tempo total e o tempo por task.
