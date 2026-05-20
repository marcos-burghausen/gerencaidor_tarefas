---
applyTo: "**"
description: "Padrao de desenvolvimento da V2: usar a V1 apenas como referencia, manter docs atualizadas, trabalhar em slices pequenos e validar apos editar."
---

# Instrucoes do projeto V2

## Contexto

- Este repositorio e a base oficial da V2.
- A V1 e somente referencia funcional e historica.
- Nao propor mudancas novas na V1.

## Como trabalhar

1. Ler `PROJECT_STATUS.md` e `docs/development/status.md` antes de implementar.
2. Escolher o menor slice vertical validavel.
3. Se criar pagina nova: consultar prototipos em `../gerenciador_de_tarefas/docs/migration/prototipo_ui/`.
4. Preferir backend primeiro quando houver contrato novo.
5. Validar logo apos a primeira edicao substantiva.
6. Atualizar documentacao impactada na mesma sessao.

## Documentacao obrigatoria

Se mudar setup, auth, endpoints, variaveis, compose ou comportamento funcional, atualizar os arquivos de `docs/` e `PROJECT_STATUS.md`.

## Fonte de verdade

- Estado atual: codigo da V2
- Processo atual: `docs/development/`
- Regras legadas ainda nao migradas: V1
