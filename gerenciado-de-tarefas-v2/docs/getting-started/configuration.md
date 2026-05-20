# Configuracao

## Backend

Variaveis principais:

- `DATABASE_URL`
- `SECRET_KEY`
- `ACCESS_TOKEN_EXPIRE_MINUTES`
- `ENV`

Exemplo conceitual:

```env
DATABASE_URL=postgresql://th_user:th_pass@db:5432/th_db
SECRET_KEY=change-me
ACCESS_TOKEN_EXPIRE_MINUTES=60
ENV=development
```

## Frontend

No fluxo oficial com containers, o Compose ja injeta:

```env
VITE_API_BASE_URL=http://localhost:8001
```

## Portas usadas hoje

- `8000`: documentacao MkDocs
- `5173`: frontend Vite
- `8001`: backend exposto no host
- `5432`: PostgreSQL

## Observacao importante

Como o desenvolvimento oficial e via containers, o Compose deve ser tratado como fonte de verdade de configuracao local.
