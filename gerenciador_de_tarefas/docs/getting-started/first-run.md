# Primeira Execução

Guia passo a passo para usar o Task History Hub pela primeira vez.

## 🎯 Interface Inicial

Ao acessar `http://localhost:3000`, você verá:

1. **Barra de navegação superior** - Duas abas principais:
   - 📋 Tasks
   - 📚 Base de consulta

2. **Hero section** - Breve descrição e botão "Atualizar dados"

3. **Conteúdo principal** - Vazio inicialmente, esperando seus dados

## 📝 Criando Seu Primeiro Projeto

!!! info "Por que criar um projeto primeiro?"
Tasks precisam estar vinculadas a um projeto. Pense em projetos como contextos de trabalho.

### Passo 1: Localizar a seção de projetos

Na aba **Tasks**, você verá a seção "**Contextos ativos**" no lado esquerdo.

### Passo 2: Preencher o formulário

```
Nome do projeto: Meu Primeiro Projeto
Escopo ou objetivo: Projeto de exemplo para aprender o sistema
Cor: [Escolha uma cor]
```

### Passo 3: Criar

Clique em **"Criar projeto"**. O projeto aparecerá na lista abaixo do formulário.

!!! tip "Sugestão de Projetos" - 💼 Trabalho - Cliente X - 🎓 Estudos - Curso Y - 🏠 Pessoal - Tarefas domésticas - 🔧 Manutenção - Infraestrutura

## ✅ Criando Sua Primeira Task

### Passo 1: Localizar o formulário

Na seção "**Registrar trabalho**" (lado direito), você encontrará o formulário de nova task.

### Passo 2: Preencher os campos

**Campos obrigatórios:**

```
Projeto: [Selecione o projeto criado]
Título da task: Configurar ambiente de desenvolvimento
```

**Campos opcionais:**

```
Contexto: Instalar Docker, configurar containers...
Observações permanentes: Documentar processo para futura referência
Status: A fazer
Prioridade: Média
Prazo: [Selecione uma data]
```

### Passo 3: Criar

Clique em **"Criar task"**. A task aparecerá na lista de tasks logo abaixo.

## 🎨 Entendendo a Interface

### Cards Estatísticos (Topo)

Após criar sua primeira task, você verá 5 cards:

```
┌─────────┬─────────┬─────────────┬────────────┬──────────────┐
│  Total  │ A fazer │ Em andamento│ Concluídas │ Tempo total  │
│    1    │    1    │      0      │     0      │    0h 0m     │
└─────────┴─────────┴─────────────┴────────────┴──────────────┘
```

### Seção de Horas Trabalhadas

Logo após os formulários, você encontra:

```
┌─────────────────────────────────────────────────┐
│ ⏱️ Horas Trabalhadas                    ▼       │
└─────────────────────────────────────────────────┘
```

Clique para expandir e ver:

- Seletor de data
- Gráfico de 24 horas
- Resumo de horas trabalhadas

### Filtros

Abaixo você encontra filtros para visualizar tasks:

```
┌──────────────────────────────────────────────────┐
│ 🔍 Buscar                                        │
│ Status ▼  │ Prioridade ▼  │ Projetos ▼         │
└──────────────────────────────────────────────────┘
```

### Card de Task

Cada task é exibida em um card expansível:

```
┌────────────────────────────────────────────────┐
│ 🟦 Meu Projeto                                 │
│ Configurar ambiente de desenvolvimento         │
│                            [A fazer] [Média] ▶ │
└────────────────────────────────────────────────┘
```

Clique para expandir e ver detalhes completos.

## ⏱️ Registrando Tempo de Trabalho

Existem duas formas de registrar tempo:

### Opção 1: Timer Automático

1. Expanda uma task clicando nela
2. Role até a seção **"Tempo"**
3. Clique em **"Iniciar timer"**
4. Trabalhe na task
5. Clique em **"Parar timer"**

!!! success "Resultado"
O tempo é calculado automaticamente e registrado.

### Opção 2: Lançamento Manual

1. Expanda uma task
2. Na seção **"Tempo"**, localize "Lançamento manual"
3. Clique em **"Início"** e selecione data/hora
4. Clique em **"Fim"** e selecione data/hora
5. (Opcional) Adicione uma nota
6. Clique em **"Registrar tempo manual"**

!!! warning "Conflitos"
O sistema detecta sobreposição de horários e mostra alerta se houver conflito.

## 📊 Visualizando Horas Trabalhadas

Após registrar tempo:

1. Expanda a seção **"Horas Trabalhadas"**
2. Selecione a data (ou clique em "Hoje")
3. Veja o gráfico de 24 horas:
   - 🟩 Verde = Hora trabalhada
   - 🟩/⬜ Gradiente = Trabalho parcial
   - ⬜ Branco = Não trabalhado

Exemplo de visualização:

```
Horas: 0  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20 21 22 23
       ░  ░  ░  ░  ░  ░  ░  ░  █  ▓  █  ▓  ▓  ░  ░  ░  ░  ░  ░  ░  ░  ░  ░  ░
```

## 📝 Acompanhando Progresso

### Adicionar Entrada de Progresso

1. Expanda a task
2. Na seção **"Progresso"**, digite:
   ```
   Endpoint finalizado, alinhamento feito
   ```
3. Clique em **"Registrar progresso"**

Isso cria um log com timestamp automático.

### Adicionar Notas

1. No final da task expandida
2. Digite sua nota:
   ```
   Reunião marcada para terça às 14h
   ```
3. Clique em **"Registrar nota"**

## 🔄 Mudando Status da Task

1. Expanda a task
2. Localize os campos editáveis no topo
3. Mude o **Status** para "Em andamento"
4. Clique em **"Salvar alterações"**

O card refletirá a mudança imediatamente.

## 📚 Timeline de Atividades

No lado direito inferior, você verá **"Histórico detalhado"** com todas as ações:

```
🔄 Status mudou de "A fazer" para "Em andamento"
   Task: Configurar ambiente...
   Projeto: Meu Primeiro Projeto
   15/05/2026 16:30
```

## 📊 Gerando Relatório

1. Role até a seção **"Relatório do período"**
2. Selecione data inicial e final
3. Clique em **"Gerar relatório"**

Você verá um resumo consolidado com:

- Tasks completadas
- Mudanças de status
- Notas e progressos
- Tempo total trabalhado

## 🎯 Próximos Passos

Agora você conhece o básico! Explore:

- [Gerenciamento de Tasks](../features/tasks.md) - Funcionalidades avançadas
- [Controle de Tempo](../features/time-tracking.md) - Detalhes do timer
- [Horas Trabalhadas](../features/work-hours.md) - Entenda os gráficos
- [Base de Consulta](../features/references.md) - Crie documentação

## 💡 Dicas Rápidas

!!! tip "Organização" - Use **projetos** para separar contextos - Use **prioridades** para destacar urgências - Use **notas** para registrar decisões - Use **filtros** para focar no que importa

!!! tip "Produtividade" - Inicie o timer assim que começar a trabalhar - Registre progresso ao completar marcos - Revise o histórico para feedback - Gere relatórios semanais

!!! tip "Manutenção" - Mantenha tasks atualizadas - Marque tasks antigas como concluídas - Faça backup regular do banco - Revise projetos inativos periodicamente
