# Padroes de desenvolvimento

Este documento define o padrao que deve ser seguido por pessoas e por outras IAs trabalhando na V2.

## Principios

- trabalhar sempre na V2, nunca implementar coisas novas na V1
- usar a V1 apenas como referencia funcional e de regra de negocio
- preferir a menor mudanca coerente com validacao rapida
- atualizar documentacao na mesma sessao em que a funcionalidade for alterada
- corrigir a causa raiz antes de adicionar remendos superficiais

## Fluxo por sessao

1. ler `PROJECT_STATUS.md`
2. ler `docs/development/status.md`
3. localizar o menor slice coerente
4. implementar
5. validar com teste, build, lint ou comando equivalente
6. atualizar documentacao impactada

## Padrao de implementacao

- backend primeiro quando a funcionalidade depende de contrato novo
- frontend primeiro apenas quando for trabalho estritamente visual sem contrato novo
- manter mudancas pequenas e fechadas por tema
- nao misturar refactor amplo com feature nova

## Prototipagem e design

- sempre consultar prototipos UI da V1 antes de criar paginas novas
- localizacao: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/`
- cada prototipo tem `code.html` funcional e `screen.png` visual
- design system completo em `tasks/DESIGN.md` com tokens
- skill disponivel: `v2-ui-prototypes` para uso de IAs
- nao criar interfaces do zero sem validar se existe prototipo correspondente

## Padrao de documentacao

Ao concluir qualquer mudanca relevante, revisar:

- `PROJECT_STATUS.md`
- `docs/development/status.md`
- guia de setup ou configuracao, se houver impacto operacional
- guia de funcionalidade, se houver impacto funcional

## Regras de validacao

- depois da primeira edicao substantiva, executar a validacao mais barata e mais proxima da mudanca
- se falhar, corrigir antes de expandir escopo
- nao considerar apenas diff visual como validacao suficiente quando houver comando executavel disponivel

## Regras de escopo

- nao abrir varios modulos grandes ao mesmo tempo
- autenticar antes de expandir dominio multiusuario
- criar modelos e endpoints em ordem de dependencia

## Fonte de verdade

- codigo da V2 para estado atual
- V1 para comportamento legado ainda nao migrado
- esta documentacao para processo corrente
