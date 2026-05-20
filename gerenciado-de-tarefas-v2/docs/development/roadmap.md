# Roadmap

## Fase 1: Fundacao consistente

1. fechar auth JWT
2. alinhar frontend com backend
3. estabilizar setup local e compose
4. adicionar testes iniciais de auth

Status atual:

- auth base concluida
- restauracao de sessao concluida
- compose com docs e backend em reload

## Fase 2: Dominio central

1. `projects`
2. `tasks`
3. `task_notes`
4. `progress_entries`
5. `time_entries`

Status atual:

- `projects`: slice inicial concluido
- proximo passo: editar/excluir projetos e iniciar `tasks`

## Fase 3: Fluxo operacional

1. timer
2. work hours
3. relatorios
4. dashboard autenticado

## Fase 4: Qualidade e entrega

1. cobertura de testes
2. CI/CD
3. observabilidade
4. documentacao de operacao

## Regra de priorizacao

Sempre preferir slices verticais pequenos:

- banco
- API
- integracao frontend
- validacao executavel
- documentacao

Antes de iniciar qualquer item grande, verificar se existe dependencia anterior nao concluida.
