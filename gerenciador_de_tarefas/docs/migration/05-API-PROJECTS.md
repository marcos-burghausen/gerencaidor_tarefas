# Guia 05: API Projects - CRUD Completo (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

1. Criar schemas Pydantic para Projects
2. Implementar service layer com lógica de negócio
3. Criar endpoints CRUD completos
4. Implementar permissões (project members)
5. Adicionar paginação e filtros
6. Criar testes automatizados

**Tempo estimado:** 4-5 horas
**Dificuldade:** Média-Alta

---

## 📚 ANTES DE COMEÇAR - Estude Isto

### SQLAlchemy Relationships (45 min) ⭐⭐⭐

- [Relationships](https://docs.sqlalchemy.org/en/20/orm/basic_relationships.html)
- [Working with Related Objects](https://docs.sqlalchemy.org/en/20/orm/tutorial.html#working-with-related-objects)

### FastAPI Dependencies (30 min) ⭐⭐

- [Dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/)
- [Classes as Dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/classes-as-dependencies/)

### Service Layer Pattern (20 min)

- [Service Layer Pattern](https://martinfowler.com/eaaCatalog/serviceLayer.html)
- [Repository Pattern](https://www.cosmicpython.com/book/chapter_02_repository.html)

**📹 Vídeos Recomendados:**

- [FastAPI CRUD Operations](https://www.youtube.com/watch?v=0RS9W8MtZe4) (30 min)
- [Repository Pattern in Python](https://www.youtube.com/watch?v=L0IxmCnNb_k) (25 min)

---

## 📝 Etapa 1: Schemas Pydantic para Projects

### 1.1 Criar app/schemas/project.py

```python
"""Project schemas."""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, validator


# ============================================================================
# PROJECT SCHEMAS
# ============================================================================

class ProjectBase(BaseModel):
    """Base project schema with common fields."""
    name: str = Field(..., min_length=1, max_length=200, description="Project name")
    description: Optional[str] = Field(None, max_length=1000, description="Project description")
    color: str = Field(..., regex="^#[0-9A-Fa-f]{6}$", description="Project color (hex)")
    icon: Optional[str] = Field(None, max_length=50, description="Project icon name")
    is_favorite: bool = Field(False, description="Is favorite project")
    archived: bool = Field(False, description="Is archived")


class ProjectCreate(ProjectBase):
    """Schema for creating a new project."""
    pass


class ProjectUpdate(BaseModel):
    """Schema for updating a project (all fields optional)."""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    color: Optional[str] = Field(None, regex="^#[0-9A-Fa-f]{6}$")
    icon: Optional[str] = Field(None, max_length=50)
    is_favorite: Optional[bool] = None
    archived: Optional[bool] = None


class ProjectResponse(ProjectBase):
    """Schema for project response."""
    id: int
    owner_id: int
    created_at: datetime
    updated_at: datetime

    # Computed fields
    task_count: Optional[int] = None
    member_count: Optional[int] = None
    total_time_minutes: Optional[int] = None

    class Config:
        orm_mode = True


class ProjectWithMembers(ProjectResponse):
    """Project response with members list."""
    members: List['ProjectMemberResponse'] = []


class ProjectListResponse(ProjectResponse):
    """Lightweight project response for lists."""
    pass


# ============================================================================
# PROJECT MEMBER SCHEMAS
# ============================================================================

class ProjectMemberBase(BaseModel):
    """Base project member schema."""
    role: str = Field(..., description="Member role: owner, admin, member, viewer")

    @validator('role')
    def validate_role(cls, v):
        """Validate role is one of allowed values."""
        allowed_roles = ['owner', 'admin', 'member', 'viewer']
        if v not in allowed_roles:
            raise ValueError(f'Role must be one of: {", ".join(allowed_roles)}')
        return v


class ProjectMemberAdd(ProjectMemberBase):
    """Schema for adding a member to project."""
    user_id: int = Field(..., description="User ID to add")


class ProjectMemberUpdate(BaseModel):
    """Schema for updating member role."""
    role: str = Field(..., description="New role")

    @validator('role')
    def validate_role(cls, v):
        """Validate role is one of allowed values."""
        allowed_roles = ['admin', 'member', 'viewer']  # Can't change to owner
        if v not in allowed_roles:
            raise ValueError(f'Role must be one of: {", ".join(allowed_roles)}')
        return v


class ProjectMemberResponse(BaseModel):
    """Schema for project member response."""
    id: int
    project_id: int
    user_id: int
    role: str
    added_at: datetime

    # User info
    user_email: Optional[str] = None
    user_username: Optional[str] = None
    user_full_name: Optional[str] = None

    class Config:
        orm_mode = True


# ============================================================================
# FILTER AND QUERY SCHEMAS
# ============================================================================

class ProjectFilters(BaseModel):
    """Schema for project filtering."""
    search: Optional[str] = Field(None, description="Search in name and description")
    owner_id: Optional[int] = Field(None, description="Filter by owner")
    is_favorite: Optional[bool] = Field(None, description="Filter favorites")
    archived: Optional[bool] = Field(False, description="Include archived")
    color: Optional[str] = Field(None, description="Filter by color")


class ProjectSort(BaseModel):
    """Schema for project sorting."""
    field: str = Field("created_at", description="Field to sort by")
    order: str = Field("desc", description="Sort order: asc or desc")

    @validator('field')
    def validate_field(cls, v):
        """Validate sort field."""
        allowed_fields = ['name', 'created_at', 'updated_at', 'task_count']
        if v not in allowed_fields:
            raise ValueError(f'Sort field must be one of: {", ".join(allowed_fields)}')
        return v

    @validator('order')
    def validate_order(cls, v):
        """Validate sort order."""
        if v not in ['asc', 'desc']:
            raise ValueError('Sort order must be asc or desc')
        return v


# Forward references
ProjectWithMembers.update_forward_refs()
```

---

## 🏗️ Etapa 2: Service Layer para Projects

### 2.1 Criar app/services/project_service.py

```python
"""Project service with business logic."""
from typing import List, Optional, Tuple
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.project import Project, ProjectMember
from app.models.user import User
from app.models.task import Task
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectFilters,
    ProjectSort,
    ProjectMemberAdd
)
from app.core.exceptions import (
    NotFoundException,
    ForbiddenException,
    ConflictException
)


class ProjectService:
    """Service for project operations."""

    @staticmethod
    async def create(
        db: AsyncSession,
        project_data: ProjectCreate,
        owner_id: int
    ) -> Project:
        """
        Create a new project.

        Args:
            db: Database session
            project_data: Project creation data
            owner_id: User ID of the owner

        Returns:
            Created project
        """
        # Create project
        project = Project(
            **project_data.dict(),
            owner_id=owner_id
        )

        db.add(project)
        await db.flush()  # Get ID before adding member

        # Add owner as member with owner role
        member = ProjectMember(
            project_id=project.id,
            user_id=owner_id,
            role='owner'
        )
        db.add(member)

        await db.commit()
        await db.refresh(project)

        return project

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        project_id: int,
        user_id: int,
        load_members: bool = False
    ) -> Project:
        """
        Get project by ID.

        Args:
            db: Database session
            project_id: Project ID
            user_id: User ID (for permission check)
            load_members: Whether to load members

        Returns:
            Project

        Raises:
            NotFoundException: If project not found
            ForbiddenException: If user has no access
        """
        # Build query
        query = select(Project).where(Project.id == project_id)

        if load_members:
            query = query.options(selectinload(Project.members))

        result = await db.execute(query)
        project = result.scalar_one_or_none()

        if not project:
            raise NotFoundException("Project", project_id)

        # Check permission
        has_access = await ProjectService.check_access(db, project_id, user_id)
        if not has_access:
            raise ForbiddenException("You don't have access to this project")

        return project

    @staticmethod
    async def list_user_projects(
        db: AsyncSession,
        user_id: int,
        filters: Optional[ProjectFilters] = None,
        sort: Optional[ProjectSort] = None,
        page: int = 1,
        per_page: int = 20
    ) -> Tuple[List[Project], int]:
        """
        List projects accessible by user with pagination.

        Args:
            db: Database session
            user_id: User ID
            filters: Filter options
            sort: Sort options
            page: Page number (1-indexed)
            per_page: Items per page

        Returns:
            Tuple of (projects list, total count)
        """
        # Base query - projects where user is member
        query = (
            select(Project)
            .join(ProjectMember)
            .where(ProjectMember.user_id == user_id)
        )

        # Apply filters
        if filters:
            if filters.search:
                search_term = f"%{filters.search}%"
                query = query.where(
                    or_(
                        Project.name.ilike(search_term),
                        Project.description.ilike(search_term)
                    )
                )

            if filters.owner_id is not None:
                query = query.where(Project.owner_id == filters.owner_id)

            if filters.is_favorite is not None:
                query = query.where(Project.is_favorite == filters.is_favorite)

            if not filters.archived:
                query = query.where(Project.archived == False)

            if filters.color:
                query = query.where(Project.color == filters.color)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await db.scalar(count_query)

        # Apply sorting
        if sort:
            if sort.field == 'name':
                order_field = Project.name
            elif sort.field == 'updated_at':
                order_field = Project.updated_at
            else:
                order_field = Project.created_at

            if sort.order == 'desc':
                query = query.order_by(order_field.desc())
            else:
                query = query.order_by(order_field.asc())
        else:
            query = query.order_by(Project.created_at.desc())

        # Apply pagination
        offset = (page - 1) * per_page
        query = query.offset(offset).limit(per_page)

        # Execute query
        result = await db.execute(query)
        projects = result.scalars().all()

        return projects, total

    @staticmethod
    async def update(
        db: AsyncSession,
        project_id: int,
        project_data: ProjectUpdate,
        user_id: int
    ) -> Project:
        """
        Update project.

        Args:
            db: Database session
            project_id: Project ID
            project_data: Update data
            user_id: User ID (for permission check)

        Returns:
            Updated project

        Raises:
            NotFoundException: If project not found
            ForbiddenException: If user can't edit
        """
        # Get project and check permission
        role = await ProjectService.get_user_role(db, project_id, user_id)
        if role not in ['owner', 'admin']:
            raise ForbiddenException("Only owner and admin can edit project")

        project = await ProjectService.get_by_id(db, project_id, user_id)

        # Update fields
        update_data = project_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(project, field, value)

        await db.commit()
        await db.refresh(project)

        return project

    @staticmethod
    async def delete(
        db: AsyncSession,
        project_id: int,
        user_id: int
    ) -> None:
        """
        Delete project (soft delete - archive).

        Args:
            db: Database session
            project_id: Project ID
            user_id: User ID (must be owner)

        Raises:
            NotFoundException: If project not found
            ForbiddenException: If user is not owner
        """
        # Check if user is owner
        role = await ProjectService.get_user_role(db, project_id, user_id)
        if role != 'owner':
            raise ForbiddenException("Only owner can delete project")

        project = await ProjectService.get_by_id(db, project_id, user_id)

        # Soft delete
        project.archived = True

        await db.commit()

    # ========================================================================
    # MEMBER MANAGEMENT
    # ========================================================================

    @staticmethod
    async def add_member(
        db: AsyncSession,
        project_id: int,
        member_data: ProjectMemberAdd,
        user_id: int
    ) -> ProjectMember:
        """Add member to project."""
        # Check permission
        role = await ProjectService.get_user_role(db, project_id, user_id)
        if role not in ['owner', 'admin']:
            raise ForbiddenException("Only owner and admin can add members")

        # Check if user exists
        user_exists = await db.get(User, member_data.user_id)
        if not user_exists:
            raise NotFoundException("User", member_data.user_id)

        # Check if already member
        existing = await db.execute(
            select(ProjectMember).where(
                ProjectMember.project_id == project_id,
                ProjectMember.user_id == member_data.user_id
            )
        )
        if existing.scalar_one_or_none():
            raise ConflictException("User is already a member")

        # Add member
        member = ProjectMember(
            project_id=project_id,
            user_id=member_data.user_id,
            role=member_data.role
        )

        db.add(member)
        await db.commit()
        await db.refresh(member)

        return member

    @staticmethod
    async def remove_member(
        db: AsyncSession,
        project_id: int,
        member_id: int,
        user_id: int
    ) -> None:
        """Remove member from project."""
        # Check permission
        role = await ProjectService.get_user_role(db, project_id, user_id)
        if role not in ['owner', 'admin']:
            raise ForbiddenException("Only owner and admin can remove members")

        # Get member
        member = await db.get(ProjectMember, member_id)
        if not member or member.project_id != project_id:
            raise NotFoundException("ProjectMember", member_id)

        # Can't remove owner
        if member.role == 'owner':
            raise ForbiddenException("Cannot remove project owner")

        await db.delete(member)
        await db.commit()

    @staticmethod
    async def get_members(
        db: AsyncSession,
        project_id: int,
        user_id: int
    ) -> List[ProjectMember]:
        """Get all project members."""
        # Check access
        has_access = await ProjectService.check_access(db, project_id, user_id)
        if not has_access:
            raise ForbiddenException("You don't have access to this project")

        result = await db.execute(
            select(ProjectMember)
            .where(ProjectMember.project_id == project_id)
            .options(selectinload(ProjectMember.user))
        )

        return result.scalars().all()

    # ========================================================================
    # PERMISSION HELPERS
    # ========================================================================

    @staticmethod
    async def check_access(
        db: AsyncSession,
        project_id: int,
        user_id: int
    ) -> bool:
        """Check if user has access to project."""
        result = await db.execute(
            select(ProjectMember).where(
                ProjectMember.project_id == project_id,
                ProjectMember.user_id == user_id
            )
        )

        return result.scalar_one_or_none() is not None

    @staticmethod
    async def get_user_role(
        db: AsyncSession,
        project_id: int,
        user_id: int
    ) -> Optional[str]:
        """Get user's role in project."""
        result = await db.execute(
            select(ProjectMember.role).where(
                ProjectMember.project_id == project_id,
                ProjectMember.user_id == user_id
            )
        )

        return result.scalar_one_or_none()
```

---

## 🛣️ Etapa 3: Criar Endpoints da API

### 3.1 Criar app/api/v1/projects.py

```python
"""Project endpoints."""
from typing import List
from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.api.deps import get_current_active_user
from app.models.user import User
from app.schemas.common import (
    DataResponse,
    PaginatedResponse,
    PaginationMeta,
    SuccessResponse
)
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    ProjectWithMembers,
    ProjectFilters,
    ProjectSort,
    ProjectMemberAdd,
    ProjectMemberResponse
)
from app.services.project_service import ProjectService

router = APIRouter()


# ============================================================================
# PROJECT CRUD
# ============================================================================

@router.post(
    "/",
    response_model=DataResponse[ProjectResponse],
    status_code=status.HTTP_201_CREATED
)
async def create_project(
    project_data: ProjectCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new project.

    The current user will be set as the owner.
    """
    project = await ProjectService.create(db, project_data, current_user.id)
    return DataResponse(
        message="Project created successfully",
        data=project
    )


@router.get(
    "/",
    response_model=PaginatedResponse[ProjectResponse]
)
async def list_projects(
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    search: str = Query(None, description="Search in name and description"),
    owner_id: int = Query(None, description="Filter by owner ID"),
    is_favorite: bool = Query(None, description="Filter favorites"),
    archived: bool = Query(False, description="Include archived"),
    color: str = Query(None, description="Filter by color"),
    sort_field: str = Query("created_at", description="Field to sort by"),
    sort_order: str = Query("desc", description="Sort order"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List all projects accessible by current user.

    Supports:
    - Pagination
    - Search
    - Filtering
    - Sorting
    """
    filters = ProjectFilters(
        search=search,
        owner_id=owner_id,
        is_favorite=is_favorite,
        archived=archived,
        color=color
    )

    sort = ProjectSort(field=sort_field, order=sort_order)

    projects, total = await ProjectService.list_user_projects(
        db, current_user.id, filters, sort, page, per_page
    )

    total_pages = (total + per_page - 1) // per_page

    return PaginatedResponse(
        data=projects,
        meta=PaginationMeta(
            page=page,
            per_page=per_page,
            total=total,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_prev=page > 1
        )
    )


@router.get(
    "/{project_id}",
    response_model=DataResponse[ProjectWithMembers]
)
async def get_project(
    project_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get project by ID.

    Includes members list.
    """
    project = await ProjectService.get_by_id(
        db, project_id, current_user.id, load_members=True
    )

    return DataResponse(data=project)


@router.patch(
    "/{project_id}",
    response_model=DataResponse[ProjectResponse]
)
async def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update project.

    Only owner and admin can update.
    """
    project = await ProjectService.update(
        db, project_id, project_data, current_user.id
    )

    return DataResponse(
        message="Project updated successfully",
        data=project
    )


@router.delete(
    "/{project_id}",
    response_model=SuccessResponse
)
async def delete_project(
    project_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete project (soft delete - archive).

    Only owner can delete.
    """
    await ProjectService.delete(db, project_id, current_user.id)

    return SuccessResponse(message="Project deleted successfully")


# ============================================================================
# MEMBER MANAGEMENT
# ============================================================================

@router.get(
    "/{project_id}/members",
    response_model=DataResponse[List[ProjectMemberResponse]]
)
async def list_project_members(
    project_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all members of a project."""
    members = await ProjectService.get_members(db, project_id, current_user.id)
    return DataResponse(data=members)


@router.post(
    "/{project_id}/members",
    response_model=DataResponse[ProjectMemberResponse],
    status_code=status.HTTP_201_CREATED
)
async def add_project_member(
    project_id: int,
    member_data: ProjectMemberAdd,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Add member to project.

    Only owner and admin can add members.
    """
    member = await ProjectService.add_member(
        db, project_id, member_data, current_user.id
    )

    return DataResponse(
        message="Member added successfully",
        data=member
    )


@router.delete(
    "/{project_id}/members/{member_id}",
    response_model=SuccessResponse
)
async def remove_project_member(
    project_id: int,
    member_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Remove member from project.

    Only owner and admin can remove members.
    Cannot remove owner.
    """
    await ProjectService.remove_member(db, project_id, member_id, current_user.id)

    return SuccessResponse(message="Member removed successfully")
```

### 3.2 Registrar router no main.py

```python
# Em app/main.py, adicione:
from app.api.v1 import auth, health, projects

# ...

app.include_router(projects.router, prefix=f"{settings.API_V1_PREFIX}/projects", tags=["projects"])
```

---

## 🧪 Etapa 4: Testar CRUD

### 4.1 Testes com cURL

**1. Criar projeto:**

```bash
# Primeiro faça login para pegar o token
TOKEN="seu_access_token_aqui"

curl -X POST http://localhost:8000/api/v1/projects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Backend API",
    "description": "Desenvolvimento da API REST",
    "color": "#3b82f6",
    "icon": "code"
  }'
```

**2. Listar projetos:**

```bash
curl http://localhost:8000/api/v1/projects \
  -H "Authorization: Bearer $TOKEN"
```

**3. Buscar projeto:**

```bash
curl "http://localhost:8000/api/v1/projects?search=Backend" \
  -H "Authorization: Bearer $TOKEN"
```

**4. Atualizar projeto:**

```bash
curl -X PATCH http://localhost:8000/api/v1/projects/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "is_favorite": true
  }'
```

**5. Adicionar membro:**

```bash
curl -X POST http://localhost:8000/api/v1/projects/1/members \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 2,
    "role": "member"
  }'
```

---

## ✅ Checklist de Conclusão

- [ ] Schemas de projeto criados
- [ ] ProjectService implementado
- [ ] Endpoints CRUD funcionando
- [ ] Paginação implementada
- [ ] Filtros funcionando
- [ ] Sistema de permissões funcionando
- [ ] Membros podem ser adicionados/removidos
- [ ] Testes manuais passando
- [ ] Documentação Swagger atualizada

---

## 🚀 Próximo Passo

CRUD de Projetos completo! 🎉

**Próximo:** [06-API-TASKS.md](06-API-TASKS.md) - Implementar CRUD de Tasks

---

**Tempo gasto:** ~4-5 horas
**Próxima sessão:** CRUD de Tasks
