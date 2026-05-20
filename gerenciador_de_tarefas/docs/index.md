# Task History Hub

Bem-vindo à documentação do **Task History Hub**, um sistema completo de rastreamento de tarefas, controle de tempo e gestão de horas trabalhadas.

## 🎯 Visão Geral

Task History Hub é uma aplicação web desenvolvida para ajudar profissionais e equipes a:

- **Gerenciar tarefas** com status, prioridades e prazos
- **Rastrear tempo** com timer integrado ou lançamentos manuais
- **Visualizar horas trabalhadas** através de gráficos por hora do dia
- **Organizar projetos** e contextos de trabalho
- **Manter base de conhecimento** com documentos e referências
- **Gerar relatórios** de atividades e feedback de períodos

## ✨ Características Principais

### 🎯 Gestão de Tarefas

- Criação e edição de tasks com campos personalizados
- Status (A fazer, Em andamento, Concluída)
- Prioridades (Baixa, Média, Alta, Crítica)
- Vinculação a projetos
- Histórico completo de mudanças

### ⏱️ Controle de Tempo

- Timer com início/parada
- Lançamento manual de períodos
- Detecção de conflitos de horários
- Histórico de tempo por task

### 📊 Horas Trabalhadas

- Visualização gráfica de 24 horas
- Cálculo automático baseado em time entries
- Barra colorida mostrando períodos trabalhados
- Navegação por data

### 📁 Organização

- Projetos com cores personalizadas
- Filtros por status, prioridade e projeto
- Busca por texto
- Timeline de atividades

### 📝 Base de Consulta

- Editor rico (Quill)
- Categorização de documentos
- Favoritos
- Syntax highlighting para código

## 🚀 Início Rápido

```bash
# Clone o repositório
git clone <seu-repositorio>

# Entre no diretório
cd vikunja

# Suba os containers
docker compose up -d

# Acesse a aplicação
open http://localhost:3000
```

Veja o [Guia de Instalação](getting-started/installation.md) para instruções detalhadas.

## 🏗️ Tecnologias

- **Backend**: Node.js 22 + Express
- **Banco de Dados**: SQLite com better-sqlite3
- **Frontend**: Vanilla JavaScript
- **Editor**: Quill.js
- **Syntax Highlighting**: Highlight.js
- **Container**: Docker + Docker Compose

## 📚 Navegação da Documentação

- **[Guia de Início](getting-started/installation.md)** - Como instalar e configurar
- **[Funcionalidades](features/overview.md)** - Descrição detalhada de cada recurso
- **[API](api/reference.md)** - Referência da API REST
- **[Desenvolvimento](development/architecture.md)** - Arquitetura e estrutura do código

## 🤝 Contribuindo

Esta documentação é viva e está sempre sendo melhorada. Sugestões e contribuições são bem-vindas!

## 📄 Licença

Este projeto é de uso interno e proprietário.
