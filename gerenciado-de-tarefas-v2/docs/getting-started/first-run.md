# Primeira execucao

## Fluxo minimo recomendado

1. subir os containers
2. aplicar migrations
3. abrir Swagger
4. testar `register`
5. testar `login`
6. testar `me`
7. abrir frontend e docs

## Teste manual inicial

### Healthcheck

```bash
curl http://localhost:8001/health
```

### Registro de usuario

```bash
curl -X POST http://localhost:8001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Senha123!",
    "full_name": "Usuario Teste"
  }'
```

### Login

```bash
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Senha123!"
  }'
```

### Usuario autenticado atual

Use o token retornado no login:

```bash
curl http://localhost:8001/api/v1/auth/me \
  -H "Authorization: Bearer <access_token>"
```

## O que validar

- backend responde
- migration de `users` aplicada
- registro cria usuario com sucesso
- login retorna bearer token
- `/auth/me` retorna o usuario autenticado
- frontend carrega landing page
- frontend responde em `5173`
- docs respondem em `8000`

## O que ainda nao esperar

- CRUD de projetos e tasks
- dashboard de produto completo
