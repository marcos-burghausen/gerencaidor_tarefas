# Status atual

## Resumo executivo

A V2 esta em fase de fundacao executavel, nao de paridade funcional.

## Backend implementado

- app FastAPI inicial
- healthcheck
- config basica
- sessao async com SQLAlchemy
- model `User`
- utilitarios JWT
- rota de registro
- rota de login
- rota de usuario atual autenticado
- dependency de autenticacao
- **CRUD completo de projetos (list, create, update, delete)**
- Alembic com duas migrations de `users`

## Frontend implementado

- setup React + TypeScript + Vite
- **Tailwind CSS 4** configurado com design tokens do protótipo V1
- **Componentes UI base**: Button, TextField, Card, Modal (src/components/ui/)
- Router
- Query client
- cliente Axios
- stores iniciais com Zustand
- landing page
- pagina de login integrada
- pagina de cadastro integrada ao endpoint de registro
- dashboard protegido inicial
- bootstrap de sessao com validacao de `/auth/me`
- **pagina protegida de projetos com CRUD completo (criar, editar, deletar)**

## Ainda nao implementado

- refresh token
- entities principais do produto
- testes automatizados
- CI/CD

## Divergencias identificadas

- README raiz da V2 estava generico e foi substituido
- README do backend estava desatualizado e referenciava Node/SQLite
- checklist de migracao na V1 nao refletia mais o estado real da V2
- o caminho oficial passou a ser desenvolvimento em containers

## Recursos de design disponíveis

- Protótipos UI completos na V1: `../gerenciador_de_tarefas/docs/migration/prototipo_ui/`
- Design system em YAML: `prototipo_ui/tasks/DESIGN.md`
- Exemplos HTML funcionais para cada módulo
- Skill de referência: `.github/skills/v2-ui-prototypes/SKILL.md`

## Conclusao pratica

O projeto ja tem autenticacao basica ponta a ponta, restauracao de sessao e um primeiro modulo de dominio funcional em `projects`. O proximo passo correto e expandir `projects` e iniciar `tasks`.

Ao implementar novas páginas, sempre consultar os protótipos da V1 para manter consistência visual.
