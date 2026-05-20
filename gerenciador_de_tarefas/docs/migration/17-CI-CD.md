# Guia 17: CI/CD Pipeline (GitLab CI/CD)

## 📋 Índice

1. [Visão Geral](#visao-geral)
2. [ANTES DE COMEÇAR](#antes-de-comecar)
3. [GitLab CI Setup](#gitlab-ci-setup)
4. [Pipelines recomendados (backend/frontend)](#pipelines)
5. [Docker Build & Push (Container Registry)](#docker-build-push)
6. [Deployment & Review Apps](#deployment)
7. [Migrations e Rollback seguros](#migrations)
8. [Segurança: SAST/DAST/Dependency/Container Scans](#security)
9. [Checklist](#checklist)

---

## 📊 Visão Geral

Adotaremos o GitLab CI/CD como plataforma de pipelines e deploys. Vantagens principais:

- Pipeline integrado com Container Registry e Environments
- Templates de segurança (SAST/DAST/Dependency/Container)
- Review Apps (ambientes dinâmicos para merge requests)
- CI variables seguras e proteção de branches

Arquitetura proposta:

```
Developer -> Git Push -> GitLab CI
  ├─ Lint / Typecheck
  ├─ Tests (unit/integration)
  ├─ Build artifacts
  ├─ Docker image build -> GitLab Container Registry
  ├─ Security scans (SAST/Dependency/Container)
  └─ Deploy (review/staging/prod) [manual gates for migrations]
```

---

## 📚 ANTES DE COMEÇAR

- 📖 [GitLab CI/CD docs](https://docs.gitlab.com/ee/ci/)
- 📖 [GitLab Auto DevOps & CI templates](https://docs.gitlab.com/ee/ci/templates/)
- 📖 [GitLab Container Registry](https://docs.gitlab.com/ee/user/packages/container_registry/)
- 📖 [Security scanning with GitLab](https://docs.gitlab.com/ee/user/application_security/)

Requisitos mínimos no GitLab:

- Projeto configurado no GitLab com `CI/CD` ativado
- Variáveis de CI em `Settings > CI/CD > Variables` (DB connection strings, registry credentials, secret keys)
- Runner disponível (shared or group runner)

---

## ⚙️ GitLab CI Setup

- Crie `.gitlab-ci.yml` na raiz do repositório.
- Crie diretório `.gitlab/ci/` com includes/fragmentos para jobs reutilizáveis (`backend.yml`, `frontend.yml`, `docker.yml`, `deploy.yml`).
- Configure variáveis no GitLab: `CI_REGISTRY`, `CI_REGISTRY_IMAGE`, `DATABASE_URL`, `SECRET_KEY`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, etc.
- Use `protected` variables e `protected` branches para `main`/`production`.

Estrutura recomendada:

```
.gitlab-ci.yml
.gitlab/ci/
  ├─ backend.yml
  ├─ frontend.yml
  ├─ docker.yml
  └─ deploy.yml
```

Inclua templates de segurança quando apropriado (SAST/DAST/etc.) com `include:`.

---

## 🧰 Pipelines recomendados (exemplos)

Exemplo mínimo de `.gitlab-ci.yml` com includes:

```yaml
stages:
  - lint
  - test
  - build
  - scan
  - publish
  - deploy

include:
  - local: ".gitlab/ci/backend.yml"
  - local: ".gitlab/ci/frontend.yml"
  - local: ".gitlab/ci/docker.yml"
  - local: ".gitlab/ci/deploy.yml"

# variables and defaults can be defined here
```

Resumo das responsabilidades:

- `lint`: checagens de estilo e typecheck (black/flake8/mypy; eslint/tsc)
- `test`: pytest e vitest/Jest com serviços (Postgres) para integração
- `build`: gerar artifacts (frontend `dist/`, backend wheel/packaging)
- `scan`: rodar SAST, Dependency Scanning, Container Scanning
- `publish`: build & push de imagens para o Container Registry
- `deploy`: deploy para review/staging/production com gates manuais

Use `cache` e `artifacts` para acelerar e compartilhar resultados entre jobs.

---

## 🐳 Docker Build & Push (GitLab Container Registry)

GitLab fornece variáveis nativas:

- `$CI_REGISTRY` — endereço do registry
- `$CI_REGISTRY_IMAGE` — caminho para a imagem do projeto

Exemplo simplificado de job para build e push usando Docker-in-Docker:

```yaml
build-and-push:
  stage: publish
  image: docker:24
  services:
    - name: docker:dind
      command: ["--experimental", "--storage-driver=overlay2"]
  variables:
    DOCKER_HOST: tcp://docker:2375/
    DOCKER_TLS_CERTDIR: ""
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" $CI_REGISTRY
    - docker build -t "$CI_REGISTRY_IMAGE:backend-$CI_COMMIT_SHORT_SHA" ./backend
    - docker push "$CI_REGISTRY_IMAGE:backend-$CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == 'main'
      when: on_success
```

Recomenda-se usar tags semânticas e `rules:` para controlar quando imagens são publicadas.

---

## 🚀 Deployment & Review Apps

- Configure `environment` nos jobs de deploy (`review/$CI_COMMIT_REF_NAME`, `staging`, `production`).
- Habilite Review Apps para criar ambientes dinâmicos em Merge Requests.
- Proteja `production` com `when: manual` e `protected` para evitar deploys automáticos.

Exemplo de job de `deploy:staging` (resumido):

```yaml
deploy-staging:
  stage: deploy
  image: bitnami/kubectl:latest
  script:
    - kubectl apply -f infrastructure/kubernetes/frontend-deployment.yaml --namespace=staging
  environment:
    name: staging
    url: https://staging.example.com
  when: manual
  rules:
    - if: $CI_COMMIT_BRANCH == 'develop'
```

---

## 🗄️ Migrations e Rollback seguros

Recomendações:

1. **Backup**: job que faz dump do banco antes de aplicar migrations (salva como artifact ou envia para S3).
2. **Dry-run / plan**: job que executa `alembic revision --autogenerate` em staging e reporta diff.
3. **Apply (manual & protected)**: job `migration:apply` com `when: manual` que executa `alembic upgrade head` no production.
4. **Smoke tests**: job que valida health endpoints e contagens básicas após migration.
5. **Rollback**: documentar e prover job para `alembic downgrade`, somente após validação do backup.

Exemplo de `migration-apply` (simples):

```yaml
migration-apply:
  stage: deploy
  image: python:3.11
  script:
    - pip install -r backend/requirements/prod.txt
    - alembic -c backend/alembic.ini upgrade head
  when: manual
  only:
    - main
  environment:
    name: production
```

Implemente dependências entre jobs: `backup` -> `migration-apply` -> `smoke-tests`.

---

## 🔒 Segurança: SAST/DAST/Dependency/Container Scans

Inclua templates de segurança do GitLab para ativar rapidamente scanners:

```yaml
include:
  - template: Security/SAST.gitlab-ci.yml
  - template: Security/Dependency-Scanning.gitlab-ci.yml
  - template: Security/Container-Scanning.gitlab-ci.yml
  - template: Security/DAST.gitlab-ci.yml
```

- Ative `Mask` e `Protect` para variáveis sensíveis.
- Configure aprovação manual para publicar imagens em produção e para aplicar migrations.

---

## ✅ Checklist (essencial)

- [ ] Criar `.gitlab-ci.yml` com includes para `backend.yml`, `frontend.yml`, `docker.yml`, `deploy.yml`.
- [ ] Configurar variables no GitLab (DB, secrets, registry creds).
- [ ] Garantir runner disponível (shared/group/own runner).
- [ ] Habilitar templates de Security (SAST, Dependency, Container, DAST).
- [ ] Criar job de backup antes de migrations e job manual para aplicar migrations em `main`.
- [ ] Configurar Review Apps para Merge Requests.
- [ ] Proteger branches `main`/`production` e variáveis sensíveis.

---

## 📞 Próximo Passo

Posso gerar um template inicial de `.gitlab-ci.yml` e os arquivos em `.gitlab/ci/` (backend, frontend, docker, deploy, migration jobs). Quer que eu gere esses arquivos agora?
