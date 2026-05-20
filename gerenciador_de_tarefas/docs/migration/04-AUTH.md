# Guia 04: Sistema de Autenticação JWT (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

1. Entender JWT (JSON Web Tokens)
2. Implementar password hashing com bcrypt
3. Criar schemas Pydantic para auth
4. Criar endpoints de registro e login
5. Implementar middleware de autenticação
6. Proteger rotas com dependencies
7. Testar sistema completo

**Tempo estimado:** 4-5 horas
**Dificuldade:** Média-Alta

---

## 📚 ANTES DE COMEÇAR - Estude Isto (IMPORTANTE!)

### JWT Basics (45 min) ⭐

- [JWT.io Introduction](https://jwt.io/introduction)
- [What is JWT - Auth0](https://auth0.com/learn/json-web-tokens)
- **Leia isso:** [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

### FastAPI Security (1 hora) ⭐⭐⭐

- [FastAPI Security Tutorial](https://fastapi.tiangolo.com/tutorial/security/)
- [OAuth2 with Password](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/)
- **IMPORTANTE:** Siga o tutorial completo do FastAPI!

### Password Hashing (30 min)

- [Passlib Documentation](https://passlib.readthedocs.io/)
- [Bcrypt Explained](https://en.wikipedia.org/wiki/Bcrypt)

**📹 Vídeos Recomendados:**

- [JWT Authentication - Traversy Media](https://www.youtube.com/watch?v=mbsmsi7l3r4) (30 min)
- [FastAPI JWT Auth - ArjanCodes](https://www.youtube.com/watch?v=0_seNFCtglk) (20 min)

**⚠️ NÃO PULE O ESTUDO!** Auth é crítico para segurança!

---

## 🔐 Etapa 1: Entender JWT

### O que é JWT?

JWT é um token no formato:

```
header.payload.signature
```

Exemplo real:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

**Decodificado:**

**Header:**

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload:**

```json
{
  "sub": "1234567890", // subject (user ID)
  "name": "John Doe",
  "iat": 1516239022 // issued at
}
```

**Signature:**

```
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret_key
)
```

### Por que JWT?

✅ **Stateless** - Servidor não precisa armazenar sessões
✅ **Portable** - Funciona entre diferentes serviços
✅ **Self-contained** - Contém todas as info necessárias
✅ **Secure** - Assinado criptograficamente

❌ **Não revogável** - Uma vez emitido, é válido até expirar
❌ **Tamanho** - Maior que session ID simples

### Nossa Estratégia

Vamos usar **2 tipos de tokens**:

1. **Access Token** - Curta duração (30 min)
   - Usado em cada request
   - Armazenado em memória (não em localStorage!)
2. **Refresh Token** - Longa duração (7 dias)
   - Usado para renovar access token
   - Armazenado em httpOnly cookie (mais seguro)

---

## 🔧 Etapa 2: Instalar Dependências

```bash
cd /pioneira/docker/My/vikunja-v2/backend

# Ativar venv
source venv/bin/activate

# Instalar (se ainda não instalou)
pip install "python-jose[cryptography]"
pip install "passlib[bcrypt]"
pip install python-multipart

# Verificar
pip list | grep -E "jose|passlib"
```

---

## 🛠️ Etapa 3: Criar Utilitários de Segurança

### 3.1 Criar utils/security.py

```python
"""Security utilities for password hashing and JWT tokens."""
from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.config import settings

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
ALGORITHM = settings.ALGORITHM
SECRET_KEY = settings.SECRET_KEY


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a password against a hash.

    Args:
        plain_password: Plain text password
        hashed_password: Hashed password from database

    Returns:
        bool: True if password matches, False otherwise
    """
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """
    Hash a password using bcrypt.

    Args:
        password: Plain text password

    Returns:
        str: Hashed password
    """
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create a JWT access token.

    Args:
        data: Data to encode in token (usually {"sub": user_id})
        expires_delta: Optional custom expiration time

    Returns:
        str: Encoded JWT token
    """
    to_encode = data.copy()

    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

    return encoded_jwt


def create_refresh_token(data: dict) -> str:
    """
    Create a JWT refresh token with longer expiration.

    Args:
        data: Data to encode in token

    Returns:
        str: Encoded JWT refresh token
    """
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire})

    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def decode_token(token: str) -> dict:
    """
    Decode and verify a JWT token.

    Args:
        token: JWT token string

    Returns:
        dict: Decoded payload

    Raises:
        JWTError: If token is invalid
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError as e:
        raise e
```

**📚 Explicação:**

- `verify_password()` - Compara senha em texto plano com hash
- `get_password_hash()` - Cria hash bcrypt da senha
- `create_access_token()` - Gera JWT de curta duração
- `create_refresh_token()` - Gera JWT de longa duração
- `decode_token()` - Decodifica e verifica JWT

---

## 📝 Etapa 4: Criar Schemas Pydantic

### 4.1 Criar schemas/auth.py

```python
"""Authentication schemas."""
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, validator


class UserRegister(BaseModel):
    """Schema for user registration."""

    email: EmailStr = Field(..., description="User email address")
    username: str = Field(..., min_length=3, max_length=50, description="Username")
    password: str = Field(..., min_length=8, max_length=100, description="Password")
    full_name: Optional[str] = Field(None, max_length=200, description="Full name")

    @validator('username')
    def username_alphanumeric(cls, v):
        """Validate username is alphanumeric."""
        if not v.replace('_', '').replace('-', '').isalnum():
            raise ValueError('Username must be alphanumeric (underscores and hyphens allowed)')
        return v

    @validator('password')
    def password_strength(cls, v):
        """Validate password strength."""
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')

        # Opcional: adicionar mais validações
        # - Pelo menos 1 maiúscula
        # - Pelo menos 1 número
        # - Pelo menos 1 caractere especial

        return v


class UserLogin(BaseModel):
    """Schema for user login."""

    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., description="Password")


class Token(BaseModel):
    """Schema for authentication token response."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """Schema for token payload."""

    sub: Optional[int] = None  # subject (user ID)
    exp: Optional[int] = None  # expiration time


class UserResponse(BaseModel):
    """Schema for user response (no sensitive data)."""

    id: int
    email: str
    username: str
    full_name: Optional[str] = None
    is_active: bool
    email_verified: bool
    created_at: str

    class Config:
        orm_mode = True


class PasswordChange(BaseModel):
    """Schema for password change."""

    old_password: str
    new_password: str = Field(..., min_length=8)

    @validator('new_password')
    def validate_new_password(cls, v, values):
        """Ensure new password is different from old."""
        if 'old_password' in values and v == values['old_password']:
            raise ValueError('New password must be different from old password')
        return v


class PasswordReset(BaseModel):
    """Schema for password reset request."""

    email: EmailStr


class PasswordResetConfirm(BaseModel):
    """Schema for password reset confirmation."""

    token: str
    new_password: str = Field(..., min_length=8)
```

**📚 Explicação:**

- `UserRegister` - Dados para criar conta
- `UserLogin` - Dados para login
- `Token` - Resposta com access e refresh tokens
- `UserResponse` - Dados do usuário (sem senha!)
- `PasswordChange` - Para trocar senha
- `PasswordReset` - Para resetar senha esquecida

---

## 🔐 Etapa 5: Criar Service de Auth

### 5.1 Criar services/auth_service.py

```python
"""Authentication service with business logic."""
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from app.models.user import User
from app.schemas.auth import UserRegister
from app.utils.security import get_password_hash, verify_password


class AuthService:
    """Authentication service."""

    @staticmethod
    async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
        """
        Get user by email.

        Args:
            db: Database session
            email: User email

        Returns:
            User or None if not found
        """
        result = await db.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_user_by_username(db: AsyncSession, username: str) -> Optional[User]:
        """Get user by username."""
        result = await db.execute(select(User).where(User.username == username))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
        """Get user by ID."""
        result = await db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create_user(db: AsyncSession, user_data: UserRegister) -> User:
        """
        Create a new user.

        Args:
            db: Database session
            user_data: User registration data

        Returns:
            Created user

        Raises:
            HTTPException: If email or username already exists
        """
        # Check if email already exists
        existing_user = await AuthService.get_user_by_email(db, user_data.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )

        # Check if username already exists
        existing_username = await AuthService.get_user_by_username(db, user_data.username)
        if existing_username:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already taken"
            )

        # Create new user
        new_user = User(
            email=user_data.email,
            username=user_data.username,
            hashed_password=get_password_hash(user_data.password),
            full_name=user_data.full_name,
            is_active=True,
            email_verified=False,  # Require email verification (implement later)
        )

        db.add(new_user)
        await db.commit()
        await db.refresh(new_user)

        return new_user

    @staticmethod
    async def authenticate_user(db: AsyncSession, email: str, password: str) -> Optional[User]:
        """
        Authenticate user with email and password.

        Args:
            db: Database session
            email: User email
            password: Plain text password

        Returns:
            User if authenticated, None otherwise
        """
        user = await AuthService.get_user_by_email(db, email)

        if not user:
            return None

        if not verify_password(password, user.hashed_password):
            return None

        if not user.is_active:
            return None

        return user
```

---

## 🛣️ Etapa 6: Criar Endpoints de Auth

### 6.1 Criar api/deps.py (Dependencies)

```python
"""FastAPI dependencies."""
from typing import AsyncGenerator, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.services.auth_service import AuthService
from app.utils.security import decode_token

# OAuth2 scheme for token authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Get current authenticated user from JWT token.

    Args:
        token: JWT access token
        db: Database session

    Returns:
        Current user

    Raises:
        HTTPException: If token is invalid or user not found
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = decode_token(token)
        user_id: Optional[int] = payload.get("sub")

        if user_id is None:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    user = await AuthService.get_user_by_id(db, user_id)

    if user is None:
        raise credentials_exception

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user"
        )

    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """
    Get current active user (shortcut dependency).

    Args:
        current_user: Current user from token

    Returns:
        Active user
    """
    return current_user
```

**📚 Explicação:**

- `oauth2_scheme` - Define onde está o endpoint de login
- `get_current_user()` - Extrai user do JWT token
- `get_current_active_user()` - Atalho para user ativo

### 6.2 Criar api/v1/auth.py (Endpoints)

```python
"""Authentication endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.auth import (
    UserRegister,
    UserLogin,
    Token,
    UserResponse,
)
from app.services.auth_service import AuthService
from app.utils.security import create_access_token, create_refresh_token
from app.api.deps import get_current_active_user
from app.models.user import User

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_db)
):
    """
    Register a new user.

    - **email**: User email (must be unique)
    - **username**: Username (must be unique, alphanumeric)
    - **password**: Password (minimum 8 characters)
    - **full_name**: Optional full name

    Returns the created user (without password).
    """
    user = await AuthService.create_user(db, user_data)
    return user


@router.post("/login", response_model=Token)
async def login(
    login_data: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """
    Login with email and password.

    Returns access token and refresh token.
    """
    user = await AuthService.authenticate_user(db, login_data.email, login_data.password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create tokens
    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: User = Depends(get_current_active_user)
):
    """
    Get current authenticated user.

    Requires authentication (Bearer token).
    """
    return current_user


@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_token: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Refresh access token using refresh token.

    - **refresh_token**: Valid refresh token

    Returns new access token and refresh token.
    """
    try:
        from app.utils.security import decode_token
        payload = decode_token(refresh_token)
        user_id: int = int(payload.get("sub"))

        user = await AuthService.get_user_by_id(db, user_id)

        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token"
            )

        # Create new tokens
        new_access_token = create_access_token(data={"sub": str(user.id)})
        new_refresh_token = create_refresh_token(data={"sub": str(user.id)})

        return {
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer"
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
```

---

## 🔗 Etapa 7: Registrar Routers no Main

Atualize `app/main.py`:

```python
"""Main FastAPI application."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.api.v1 import auth

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix=f"{settings.API_V1_PREFIX}/auth", tags=["auth"])


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running"
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}
```

---

## 🧪 Etapa 8: Testar Sistema

### 8.1 Iniciar Aplicação

```bash
cd /pioneira/docker/My/vikunja-v2/backend

# Ativar venv
source venv/bin/activate

# Iniciar servidor
uvicorn app.main:app --reload --port 8000

# Ou usar Docker Compose
cd ../../infrastructure/docker
docker compose up -d
```

### 8.2 Testar com cURL

**1. Registrar usuário:**

```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "securepass123",
    "full_name": "Test User"
  }'

# Resposta esperada:
# {
#   "id": 1,
#   "email": "test@example.com",
#   "username": "testuser",
#   "full_name": "Test User",
#   "is_active": true,
#   "email_verified": false,
#   "created_at": "2026-05-15T..."
# }
```

**2. Login:**

```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "securepass123"
  }'

# Resposta:
# {
#   "access_token": "eyJhbGc...",
#   "refresh_token": "eyJhbGc...",
#   "token_type": "bearer"
# }

# COPIE o access_token!
```

**3. Acessar rota protegida:**

```bash
# Substitua SEU_TOKEN pelo access_token recebido
curl http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer SEU_TOKEN"

# Resposta:
# {
#   "id": 1,
#   "email": "test@example.com",
#   ...
# }
```

### 8.3 Testar no Swagger

1. Acesse: http://localhost:8000/docs
2. Teste `/api/v1/auth/register` (POST)
3. Teste `/api/v1/auth/login` (POST)
4. Clique em "Authorize" (canto superior direito)
5. Cole o `access_token`
6. Teste `/api/v1/auth/me` (GET) - deve funcionar!

---

## 🧪 Etapa 9: Criar Testes Automatizados

Crie `tests/test_auth.py`:

```python
"""Tests for authentication."""
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.main import app
from app.services.auth_service import AuthService
from app.schemas.auth import UserRegister


@pytest.mark.asyncio
async def test_register_user(client: AsyncClient):
    """Test user registration."""
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "newuser@example.com",
            "username": "newuser",
            "password": "password123",
            "full_name": "New User"
        }
    )

    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "newuser@example.com"
    assert data["username"] == "newuser"
    assert "id" in data
    assert "hashed_password" not in data  # Never return password!


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient, test_user):
    """Test successful login."""
    response = await client.post(
        "/api/v1/auth/login",
        json={
            "email": test_user.email,
            "password": "testpassword"
        }
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient, test_user):
    """Test login with wrong password."""
    response = await client.post(
        "/api/v1/auth/login",
        json={
            "email": test_user.email,
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_me(client: AsyncClient, test_user, auth_headers):
    """Test get current user."""
    response = await client.get(
        "/api/v1/auth/me",
        headers=auth_headers
    )

    assert response.status_code == 200
    data = response.json()
    assert data["email"] == test_user.email
```

**Executar testes:**

```bash
pytest tests/test_auth.py -v
```

---

## ✅ Checklist de Conclusão

- [ ] JWT conceitos entendidos
- [ ] Dependências instaladas (jose, passlib)
- [ ] security.py com funções de hash e JWT
- [ ] schemas/auth.py com validações
- [ ] services/auth_service.py com lógica
- [ ] api/deps.py com dependencies
- [ ] api/v1/auth.py com endpoints
- [ ] Routers registrados no main.py
- [ ] Testes manuais passando (cURL ou Swagger)
- [ ] Testes automatizados criados
- [ ] Cobertura de testes >70%

---

## 🔒 Segurança - Checklist Final

Antes de produção, verifique:

- [ ] SECRET_KEY é forte e único (não use o padrão!)
- [ ] Passwords têm mínimo 8 caracteres
- [ ] Bcrypt rounds configurado (padrão: 12)
- [ ] HTTPS habilitado
- [ ] CORS configurado corretamente
- [ ] Rate limiting implementado
- [ ] Tokens têm tempo de expiração curto
- [ ] Refresh tokens invalidados após uso (implementar depois)
- [ ] Email verification implementado
- [ ] 2FA disponível (implementar depois)

---

## 📚 Recursos Adicionais

### Documentação

- [FastAPI Security](https://fastapi.tiangolo.com/tutorial/security/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

### Tutoriais

- [FastAPI JWT Auth - Real Python](https://realpython.com/fastapi-python-web-apis/)
- [JWT Implementation](https://github.com/tiangolo/fastapi/discussions/4260)

### Exemplos

- [FastAPI Users](https://github.com/fastapi-users/fastapi-users) - Lib completa
- [Full Stack FastAPI](https://github.com/tiangolo/full-stack-fastapi-template)

---

## 🚀 Próximo Passo

Parabéns! 🎉 Seu sistema de autenticação está funcionando!

**Próximo:** [05-API-PROJECTS.md](05-API-PROJECTS.md) - Implementar CRUD de Projects

---

**Tempo gasto:** ~4-5 horas
**Próxima sessão:** CRUD Endpoints
