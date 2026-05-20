# Gerenciador de Tarefas V2 - Frontend

Frontend oficial da V2 em React + TypeScript + Vite.

## Stack atual

- React 19
- React Router
- TanStack Query (React Query)
- Axios
- Zustand
- TypeScript
- Vite

## Estrutura inicial

- `src/config`: constantes e configuracao da aplicacao
- `src/services`: cliente HTTP (Axios)
- `src/stores`: estado de cliente com Zustand
- `src/components/layout`: shell base da aplicacao
- `src/pages`: paginas iniciais (dashboard/login)
- `src/types`: tipos centrais

## Variaveis de ambiente

No fluxo oficial com containers, o Compose ja injeta:

```env
VITE_API_BASE_URL=http://localhost:8001
```

## Desenvolvimento com Docker

```bash
cd ..
docker compose up -d frontend
```

Isso sobe o Vite na porta `5173` com o código montado por volume.

## Estado atual

Implementado:

- landing page
- login integrado
- cadastro integrado ao backend
- cliente HTTP base
- stores iniciais
- restauracao de sessao ao abrir a aplicacao
- dashboard protegido inicial
- logout local
- area inicial de projetos com listagem e criacao

Pendente:

- validacao de sessao no reload
- telas de dominio principal
