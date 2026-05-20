# Fluxo de documentacao

## Objetivo

Garantir que a documentacao acompanhe o codigo e nao vire passivo tecnico.

## Quando atualizar a documentacao

Atualize a documentacao na mesma sessao quando houver mudanca em:

- setup local
- variavel de ambiente
- porta ou compose
- endpoint publico
- fluxo de autenticacao
- funcionalidade visivel para usuario
- roadmap ou status do projeto

## Ordem sugerida

1. implementar a mudanca
2. validar a mudanca
3. atualizar docs afetadas
4. registrar o novo estado em `PROJECT_STATUS.md`

## Documentos obrigatorios por tipo de mudanca

### Mudanca de infraestrutura

- `docs/getting-started/installation.md`
- `docs/getting-started/configuration.md`

### Mudanca de estado do projeto

- `PROJECT_STATUS.md`
- `docs/development/status.md`

### Mudanca funcional

- `docs/features/overview.md`
- `docs/features/modules.md`

## Regra simples

Se uma pessoa nova nao conseguir entender como rodar ou o que mudou sem abrir o codigo, a documentacao ainda nao esta em dia.
