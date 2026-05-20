# Guia 06: API Tasks - CRUD Completo e Complexo (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

1. Criar schemas completos para Tasks
2. Implementar TaskService com lógica complexa
3. Criar endpoints CRUD avançados
4. Implementar Progress Entries e Notes
5. Adicionar filtros e ordenação avançada
6. Implementar Task History (audit log)
7. Criar testes automatizados

**Tempo estimado:** 5-6 horas
**Dificuldade:** Alta (muitos relacionamentos)

---

## 📚 ANTES DE COMEÇAR - Estude Isto

### SQLAlchemy Advanced (1 hora) ⭐⭐⭐

- [Many-to-One Relationships](https://docs.sqlalchemy.org/en/20/orm/basic_relationships.html#many-to-one)
- [One-to-Many Relationships](https://docs.sqlalchemy.org/en/20/orm/basic_relationships.html#one-to-many)
- [Eager Loading](https://docs.sqlalchemy.org/en/20/orm/queryguide.html#joined-eager-loading)

### Complex Queries (45 min) ⭐⭐

- [Joins](https://docs.sqlalchemy.org/en/20/orm/queryguide.html#joins)
- [Subqueries](https://docs.sqlalchemy.org/en/20/orm/queryguide.html#subqueries)
- [Aggregations](https://docs.sqlalchemy.org/en/20/orm/queryguide.html#aggregating-with-group-by)

### JSON Fields (30 min)

- [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)
- [SQLAlchemy JSON Type](https://docs.sqlalchemy.org/en/20/core/type_basics.html#sqlalchemy.types.JSON)

**📹 Vídeos Recomendados:**

- [Advanced SQLAlchemy](https://www.youtube.com/watch?v=woKYyhLCcnU) (40 min)
- [Complex Queries in FastAPI](https://www.youtube.com/watch?v=1TY-oWNSG0Y) (35 min)

---

## 📝 Etapa 1: Schemas Completos para Tasks

### 1.1 Criar app/schemas/task.py

```python
"""Task schemas - Complex and complete."""
from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, Field, validator
from enum import Enum


# ============================================================================
# ENUMS
# ============================================================================

class TaskStatus(str, Enum):
    """Task status options."""
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    DONE = "done"
    CANCELLED = "cancelled"


class TaskPriority(str, Enum):
    """Task priority levels."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


# ============================================================================
# TASK SCHEMAS
# ============================================================================

class TaskBase(BaseModel):
    """Base task schema."""
    title: str = Field(..., min_length=1, max_length=500, description="Task title")
    description: Optional[str] = Field(None, description="Task description")
    status: TaskStatus = Field(TaskStatus.TODO, description="Task status")
    priority: TaskPriority = Field(TaskPriority.MEDIUM, description="Task priority")
    project_id: int = Field(..., description="Project ID")
    assigned_to: Optional[int] = Field(None, description="User ID assigned to")
    due_date: Optional[date] = Field(None, description="Due date")
    tags: List[str] = Field(default_factory=list, description="Task tags")
    estimated_minutes: Optional[int] = Field(None, ge=0, description="Estimated time in minutes")


class TaskCreate(TaskBase):
    """Schema for creating a task."""
    pass


class TaskUpdate(BaseModel):
    """Schema for updating a task (all fields optional)."""
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    project_id: Optional[int] = None
    assigned_to: Optional[int] = None
    due_date: Optional[date] = None
    tags: Optional[List[str]] = None
    estimated_minutes: Optional[int] = Field(None, ge=0)


class TaskResponse(TaskBase):
    """Schema for task response."""
    id: int
    created_by: int
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime] = None

    # Computed fields
    total_time_minutes: Optional[int] = None
    progress_percentage: Optional[int] = None
    notes_count: Optional[int] = None
    is_overdue: Optional[bool] = None

    # Related data (optional)
    project_name: Optional[str] = None
    project_color: Optional[str] = None
    assigned_to_name: Optional[str] = None
    created_by_name: Optional[str] = None

    class Config:
        orm_mode = True


class TaskDetailResponse(TaskResponse):
    """Detailed task response with all related data."""
    progress_entries: List['ProgressEntryResponse'] = []
    notes: List['TaskNoteResponse'] = []
    time_entries: List['TimeEntryResponse'] = []
    history: List['TaskHistoryResponse'] = []


# ============================================================================
# PROGRESS ENTRY SCHEMAS
# ============================================================================

class ProgressEntryBase(BaseModel):
    """Base progress entry schema."""
    description: str = Field(..., min_length=1, max_length=1000)
    percentage: int = Field(..., ge=0, le=100, description="Progress percentage")


class ProgressEntryCreate(ProgressEntryBase):
    """Schema for creating progress entry."""
    pass


class ProgressEntryResponse(ProgressEntryBase):
    """Schema for progress entry response."""
    id: int
    task_id: int
    created_by: int
    created_at: datetime
    created_by_name: Optional[str] = None

    class Config:
        orm_mode = True


# ============================================================================
# TASK NOTE SCHEMAS
# ============================================================================

class TaskNoteBase(BaseModel):
    """Base task note schema."""
    content: str = Field(..., min_length=1, max_length=5000, description="Note content")


class TaskNoteCreate(TaskNoteBase):
    """Schema for creating task note."""
    pass


class TaskNoteUpdate(BaseModel):
    """Schema for updating task note."""
    content: str = Field(..., min_length=1, max_length=5000)


class TaskNoteResponse(TaskNoteBase):
    """Schema for task note response."""
    id: int
    task_id: int
    created_by: int
    created_at: datetime
    updated_at: datetime
    created_by_name: Optional[str] = None

    class Config:
        orm_mode = True


# ============================================================================
# TIME ENTRY SCHEMAS (preview, detailed in guide 07)
# ============================================================================

class TimeEntryResponse(BaseModel):
    """Simple time entry response for task detail."""
    id: int
    task_id: int
    start_time: datetime
    end_time: Optional[datetime]
    duration_minutes: Optional[int]
    is_running: bool
    description: Optional[str]

    class Config:
        orm_mode = True


# ============================================================================
# TASK HISTORY SCHEMAS
# ============================================================================

class TaskHistoryResponse(BaseModel):
    """Schema for task history (audit log)."""
    id: int
    task_id: int
    changed_by: int
    changed_at: datetime
    field_name: str
    old_value: Optional[str]
    new_value: Optional[str]
    changed_by_name: Optional[str] = None

    class Config:
        orm_mode = True


# ============================================================================
# FILTER AND QUERY SCHEMAS
# ============================================================================

class TaskFilters(BaseModel):
    """Schema for task filtering."""
    search: Optional[str] = Field(None, description="Search in title and description")
    status: Optional[List[TaskStatus]] = Field(None, description="Filter by status")
    priority: Optional[List[TaskPriority]] = Field(None, description="Filter by priority")
    project_id: Optional[int] = Field(None, description="Filter by project")
    assigned_to: Optional[int] = Field(None, description="Filter by assigned user")
    created_by: Optional[int] = Field(None, description="Filter by creator")
    due_date_from: Optional[date] = Field(None, description="Due date range start")
    due_date_to: Optional[date] = Field(None, description="Due date range end")
    overdue_only: Optional[bool] = Field(None, description="Show only overdue tasks")
    tags: Optional[List[str]] = Field(None, description="Filter by tags")
    has_time_entries: Optional[bool] = Field(None, description="Has time entries")


class TaskSort(BaseModel):
    """Schema for task sorting."""
    field: str = Field("created_at", description="Field to sort by")
    order: str = Field("desc", description="Sort order: asc or desc")

    @validator('field')
    def validate_field(cls, v):
        """Validate sort field."""
        allowed_fields = [
            'title', 'status', 'priority', 'created_at', 'updated_at',
            'due_date', 'total_time_minutes', 'progress_percentage'
        ]
        if v not in allowed_fields:
            raise ValueError(f'Sort field must be one of: {", ".join(allowed_fields)}')
        return v

    @validator('order')
    def validate_order(cls, v):
        """Validate sort order."""
        if v not in ['asc', 'desc']:
            raise ValueError('Sort order must be asc or desc')
        return v


class TaskStats(BaseModel):
    """Task statistics response."""
    total_tasks: int
    by_status: dict
    by_priority: dict
    overdue_count: int
    completed_today: int
    total_time_minutes: int
    avg_completion_time_days: Optional[float]


# Forward references
TaskDetailResponse.update_forward_refs()
```

---

## 🏗️ Etapa 2: TaskService Complexo

### 2.1 Criar app/services/task_service.py

```python
"""Task service with complex business logic."""
from datetime import datetime, date
from typing import List, Optional, Tuple, Dict
from sqlalchemy import select, func, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.task import Task, TaskHistory, ProgressEntry, TaskNote
from app.models.project import Project
from app.models.user import User
from app.schemas.task import (
    TaskCreate,
    TaskUpdate,
    TaskFilters,
    TaskSort,
    ProgressEntryCreate,
    TaskNoteCreate,
    TaskNoteUpdate
)
from app.core.exceptions import (
    NotFoundException,
    ForbiddenException,
    ValidationException
)
from app.services.project_service import ProjectService


class TaskService:
    """Service for task operations."""

    @staticmethod
    async def create(
        db: AsyncSession,
        task_data: TaskCreate,
        user_id: int
    ) -> Task:
        """
        Create a new task.

        Args:
            db: Database session
            task_data: Task creation data
            user_id: User ID (creator)

        Returns:
            Created task

        Raises:
            NotFoundException: If project not found
            ForbiddenException: If user has no access to project
        """
        # Check project access
        project_role = await ProjectService.get_user_role(
            db, task_data.project_id, user_id
        )
        if not project_role:
            raise ForbiddenException("You don't have access to this project")

        # Check if assigned_to user exists and has access
        if task_data.assigned_to:
            assigned_role = await ProjectService.get_user_role(
                db, task_data.project_id, task_data.assigned_to
            )
            if not assigned_role:
                raise ValidationException(
                    "Assigned user must be a project member",
                    {"assigned_to": task_data.assigned_to}
                )

        # Create task
        task = Task(
            **task_data.dict(),
            created_by=user_id
        )

        db.add(task)
        await db.commit()
        await db.refresh(task)

        # Create history entry
        await TaskService._create_history(
            db, task.id, user_id, "created", None, "Task created"
        )

        return task

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        task_id: int,
        user_id: int,
        load_relations: bool = False
    ) -> Task:
        """
        Get task by ID.

        Args:
            db: Database session
            task_id: Task ID
            user_id: User ID (for permission check)
            load_relations: Whether to load all relations

        Returns:
            Task

        Raises:
            NotFoundException: If task not found
            ForbiddenException: If user has no access
        """
        query = select(Task).where(Task.id == task_id)

        if load_relations:
            query = query.options(
                selectinload(Task.progress_entries),
                selectinload(Task.notes),
                selectinload(Task.time_entries),
                selectinload(Task.history)
            )

        result = await db.execute(query)
        task = result.scalar_one_or_none()

        if not task:
            raise NotFoundException("Task", task_id)

        # Check project access
        project_role = await ProjectService.get_user_role(
            db, task.project_id, user_id
        )
        if not project_role:
            raise ForbiddenException("You don't have access to this task")

        return task

    @staticmethod
    async def list_tasks(
        db: AsyncSession,
        user_id: int,
        filters: Optional[TaskFilters] = None,
        sort: Optional[TaskSort] = None,
        page: int = 1,
        per_page: int = 20
    ) -> Tuple[List[Task], int]:
        """
        List tasks with complex filtering.

        Args:
            db: Database session
            user_id: User ID
            filters: Filter options
            sort: Sort options
            page: Page number
            per_page: Items per page

        Returns:
            Tuple of (tasks list, total count)
        """
        # Base query - tasks in projects where user is member
        from app.models.project import ProjectMember

        query = (
            select(Task)
            .join(Project, Task.project_id == Project.id)
            .join(ProjectMember, ProjectMember.project_id == Project.id)
            .where(ProjectMember.user_id == user_id)
        )

        # Apply filters
        if filters:
            if filters.search:
                search_term = f"%{filters.search}%"
                query = query.where(
                    or_(
                        Task.title.ilike(search_term),
                        Task.description.ilike(search_term)
                    )
                )

            if filters.status:
                query = query.where(Task.status.in_([s.value for s in filters.status]))

            if filters.priority:
                query = query.where(Task.priority.in_([p.value for p in filters.priority]))

            if filters.project_id:
                query = query.where(Task.project_id == filters.project_id)

            if filters.assigned_to:
                query = query.where(Task.assigned_to == filters.assigned_to)

            if filters.created_by:
                query = query.where(Task.created_by == filters.created_by)

            if filters.due_date_from:
                query = query.where(Task.due_date >= filters.due_date_from)

            if filters.due_date_to:
                query = query.where(Task.due_date <= filters.due_date_to)

            if filters.overdue_only:
                today = date.today()
                query = query.where(
                    and_(
                        Task.due_date < today,
                        Task.status != "done"
                    )
                )

            if filters.tags:
                # PostgreSQL array contains
                for tag in filters.tags:
                    query = query.where(Task.tags.contains([tag]))

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await db.scalar(count_query)

        # Apply sorting
        if sort:
            if sort.field == 'title':
                order_field = Task.title
            elif sort.field == 'status':
                order_field = Task.status
            elif sort.field == 'priority':
                order_field = Task.priority
            elif sort.field == 'due_date':
                order_field = Task.due_date
            elif sort.field == 'updated_at':
                order_field = Task.updated_at
            else:
                order_field = Task.created_at

            if sort.order == 'desc':
                query = query.order_by(order_field.desc())
            else:
                query = query.order_by(order_field.asc())
        else:
            query = query.order_by(Task.created_at.desc())

        # Apply pagination
        offset = (page - 1) * per_page
        query = query.offset(offset).limit(per_page)

        # Execute
        result = await db.execute(query)
        tasks = result.scalars().unique().all()

        return tasks, total

    @staticmethod
    async def update(
        db: AsyncSession,
        task_id: int,
        task_data: TaskUpdate,
        user_id: int
    ) -> Task:
        """
        Update task with history tracking.

        Args:
            db: Database session
            task_id: Task ID
            task_data: Update data
            user_id: User ID

        Returns:
            Updated task
        """
        task = await TaskService.get_by_id(db, task_id, user_id)

        # Track changes for history
        update_data = task_data.dict(exclude_unset=True)

        for field, new_value in update_data.items():
            old_value = getattr(task, field)

            # Skip if no change
            if old_value == new_value:
                continue

            # Update field
            setattr(task, field, new_value)

            # Create history entry
            await TaskService._create_history(
                db, task_id, user_id, field, str(old_value), str(new_value)
            )

        # If status changed to done, set completed_at
        if 'status' in update_data and update_data['status'] == 'done':
            task.completed_at = datetime.utcnow()

        await db.commit()
        await db.refresh(task)

        return task

    @staticmethod
    async def delete(
        db: AsyncSession,
        task_id: int,
        user_id: int
    ) -> None:
        """
        Delete task.

        Only creator or project owner/admin can delete.
        """
        task = await TaskService.get_by_id(db, task_id, user_id)

        # Check permission
        if task.created_by != user_id:
            project_role = await ProjectService.get_user_role(
                db, task.project_id, user_id
            )
            if project_role not in ['owner', 'admin']:
                raise ForbiddenException("Only creator or project owner/admin can delete")

        await db.delete(task)
        await db.commit()

    # ========================================================================
    # PROGRESS ENTRIES
    # ========================================================================

    @staticmethod
    async def add_progress(
        db: AsyncSession,
        task_id: int,
        progress_data: ProgressEntryCreate,
        user_id: int
    ) -> ProgressEntry:
        """Add progress entry to task."""
        # Check access
        task = await TaskService.get_by_id(db, task_id, user_id)

        progress = ProgressEntry(
            task_id=task_id,
            created_by=user_id,
            **progress_data.dict()
        )

        db.add(progress)

        # Create history
        await TaskService._create_history(
            db, task_id, user_id, "progress",
            None, f"{progress_data.percentage}%: {progress_data.description}"
        )

        await db.commit()
        await db.refresh(progress)

        return progress

    @staticmethod
    async def get_progress_entries(
        db: AsyncSession,
        task_id: int,
        user_id: int
    ) -> List[ProgressEntry]:
        """Get all progress entries for task."""
        # Check access
        await TaskService.get_by_id(db, task_id, user_id)

        result = await db.execute(
            select(ProgressEntry)
            .where(ProgressEntry.task_id == task_id)
            .order_by(ProgressEntry.created_at.desc())
        )

        return result.scalars().all()

    # ========================================================================
    # NOTES
    # ========================================================================

    @staticmethod
    async def add_note(
        db: AsyncSession,
        task_id: int,
        note_data: TaskNoteCreate,
        user_id: int
    ) -> TaskNote:
        """Add note to task."""
        # Check access
        await TaskService.get_by_id(db, task_id, user_id)

        note = TaskNote(
            task_id=task_id,
            created_by=user_id,
            **note_data.dict()
        )

        db.add(note)
        await db.commit()
        await db.refresh(note)

        return note

    @staticmethod
    async def update_note(
        db: AsyncSession,
        note_id: int,
        note_data: TaskNoteUpdate,
        user_id: int
    ) -> TaskNote:
        """Update task note (only by creator)."""
        note = await db.get(TaskNote, note_id)

        if not note:
            raise NotFoundException("TaskNote", note_id)

        if note.created_by != user_id:
            raise ForbiddenException("Only note creator can update")

        note.content = note_data.content

        await db.commit()
        await db.refresh(note)

        return note

    @staticmethod
    async def delete_note(
        db: AsyncSession,
        note_id: int,
        user_id: int
    ) -> None:
        """Delete task note (only by creator)."""
        note = await db.get(TaskNote, note_id)

        if not note:
            raise NotFoundException("TaskNote", note_id)

        if note.created_by != user_id:
            raise ForbiddenException("Only note creator can delete")

        await db.delete(note)
        await db.commit()

    # ========================================================================
    # STATISTICS
    # ========================================================================

    @staticmethod
    async def get_stats(
        db: AsyncSession,
        user_id: int,
        project_id: Optional[int] = None
    ) -> Dict:
        """Get task statistics."""
        from app.models.project import ProjectMember

        # Base query
        query = (
            select(Task)
            .join(Project)
            .join(ProjectMember)
            .where(ProjectMember.user_id == user_id)
        )

        if project_id:
            query = query.where(Task.project_id == project_id)

        result = await db.execute(query)
        tasks = result.scalars().all()

        # Calculate stats
        total_tasks = len(tasks)

        by_status = {}
        by_priority = {}
        overdue_count = 0
        completed_today = 0
        total_time = 0

        today = date.today()

        for task in tasks:
            # By status
            status_key = task.status
            by_status[status_key] = by_status.get(status_key, 0) + 1

            # By priority
            priority_key = task.priority
            by_priority[priority_key] = by_priority.get(priority_key, 0) + 1

            # Overdue
            if task.due_date and task.due_date < today and task.status != 'done':
                overdue_count += 1

            # Completed today
            if task.completed_at and task.completed_at.date() == today:
                completed_today += 1

        return {
            "total_tasks": total_tasks,
            "by_status": by_status,
            "by_priority": by_priority,
            "overdue_count": overdue_count,
            "completed_today": completed_today,
            "total_time_minutes": total_time,
            "avg_completion_time_days": None  # TODO: Calculate
        }

    # ========================================================================
    # HELPERS
    # ========================================================================

    @staticmethod
    async def _create_history(
        db: AsyncSession,
        task_id: int,
        user_id: int,
        field_name: str,
        old_value: Optional[str],
        new_value: Optional[str]
    ) -> None:
        """Create task history entry."""
        history = TaskHistory(
            task_id=task_id,
            changed_by=user_id,
            field_name=field_name,
            old_value=old_value,
            new_value=new_value
        )

        db.add(history)
        # Don't commit here - will be committed by caller
```

---

## 🛣️ Etapa 3: Criar Endpoints da API

### 3.1 Criar app/api/v1/tasks.py

```python
"""Task endpoints - Complete CRUD."""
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
from app.schemas.task import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
    TaskDetailResponse,
    TaskFilters,
    TaskSort,
    TaskStatus,
    TaskPriority,
    ProgressEntryCreate,
    ProgressEntryResponse,
    TaskNoteCreate,
    TaskNoteUpdate,
    TaskNoteResponse,
    TaskStats
)
from app.services.task_service import TaskService

router = APIRouter()


# ============================================================================
# TASK CRUD
# ============================================================================

@router.post(
    "/",
    response_model=DataResponse[TaskResponse],
    status_code=status.HTTP_201_CREATED
)
async def create_task(
    task_data: TaskCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new task.

    User must be a member of the project.
    """
    task = await TaskService.create(db, task_data, current_user.id)
    return DataResponse(
        message="Task created successfully",
        data=task
    )


@router.get(
    "/",
    response_model=PaginatedResponse[TaskResponse]
)
async def list_tasks(
    # Pagination
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),

    # Filters
    search: str = Query(None),
    status: List[TaskStatus] = Query(None),
    priority: List[TaskPriority] = Query(None),
    project_id: int = Query(None),
    assigned_to: int = Query(None),
    created_by: int = Query(None),
    overdue_only: bool = Query(False),

    # Sorting
    sort_field: str = Query("created_at"),
    sort_order: str = Query("desc"),

    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List all tasks accessible by current user.

    Supports:
    - Pagination
    - Complex filtering
    - Sorting
    """
    filters = TaskFilters(
        search=search,
        status=status,
        priority=priority,
        project_id=project_id,
        assigned_to=assigned_to,
        created_by=created_by,
        overdue_only=overdue_only
    )

    sort = TaskSort(field=sort_field, order=sort_order)

    tasks, total = await TaskService.list_tasks(
        db, current_user.id, filters, sort, page, per_page
    )

    total_pages = (total + per_page - 1) // per_page

    return PaginatedResponse(
        data=tasks,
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
    "/{task_id}",
    response_model=DataResponse[TaskDetailResponse]
)
async def get_task(
    task_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get task by ID with all details.

    Includes:
    - Progress entries
    - Notes
    - Time entries
    - History
    """
    task = await TaskService.get_by_id(
        db, task_id, current_user.id, load_relations=True
    )

    return DataResponse(data=task)


@router.patch(
    "/{task_id}",
    response_model=DataResponse[TaskResponse]
)
async def update_task(
    task_id: int,
    task_data: TaskUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update task.

    All changes are tracked in history.
    """
    task = await TaskService.update(db, task_id, task_data, current_user.id)

    return DataResponse(
        message="Task updated successfully",
        data=task
    )


@router.delete(
    "/{task_id}",
    response_model=SuccessResponse
)
async def delete_task(
    task_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete task.

    Only creator or project owner/admin can delete.
    """
    await TaskService.delete(db, task_id, current_user.id)

    return SuccessResponse(message="Task deleted successfully")


# ============================================================================
# PROGRESS ENTRIES
# ============================================================================

@router.post(
    "/{task_id}/progress",
    response_model=DataResponse[ProgressEntryResponse],
    status_code=status.HTTP_201_CREATED
)
async def add_progress(
    task_id: int,
    progress_data: ProgressEntryCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Add progress entry to task."""
    progress = await TaskService.add_progress(
        db, task_id, progress_data, current_user.id
    )

    return DataResponse(
        message="Progress added successfully",
        data=progress
    )


@router.get(
    "/{task_id}/progress",
    response_model=DataResponse[List[ProgressEntryResponse]]
)
async def get_progress_entries(
    task_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all progress entries for task."""
    entries = await TaskService.get_progress_entries(db, task_id, current_user.id)
    return DataResponse(data=entries)


# ============================================================================
# NOTES
# ============================================================================

@router.post(
    "/{task_id}/notes",
    response_model=DataResponse[TaskNoteResponse],
    status_code=status.HTTP_201_CREATED
)
async def add_note(
    task_id: int,
    note_data: TaskNoteCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Add note to task."""
    note = await TaskService.add_note(db, task_id, note_data, current_user.id)

    return DataResponse(
        message="Note added successfully",
        data=note
    )


@router.patch(
    "/{task_id}/notes/{note_id}",
    response_model=DataResponse[TaskNoteResponse]
)
async def update_note(
    task_id: int,
    note_id: int,
    note_data: TaskNoteUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update task note (only by creator)."""
    note = await TaskService.update_note(db, note_id, note_data, current_user.id)

    return DataResponse(
        message="Note updated successfully",
        data=note
    )


@router.delete(
    "/{task_id}/notes/{note_id}",
    response_model=SuccessResponse
)
async def delete_note(
    task_id: int,
    note_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete task note (only by creator)."""
    await TaskService.delete_note(db, note_id, current_user.id)

    return SuccessResponse(message="Note deleted successfully")


# ============================================================================
# STATISTICS
# ============================================================================

@router.get(
    "/stats",
    response_model=DataResponse[TaskStats]
)
async def get_task_stats(
    project_id: int = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get task statistics."""
    stats = await TaskService.get_stats(db, current_user.id, project_id)
    return DataResponse(data=stats)
```

### 3.2 Registrar router no main.py

```python
# Em app/main.py, adicione:
from app.api.v1 import auth, health, projects, tasks

# ...

app.include_router(tasks.router, prefix=f"{settings.API_V1_PREFIX}/tasks", tags=["tasks"])
```

---

## ✅ Checklist de Conclusão

- [ ] Schemas complexos de task criados
- [ ] Enums de status e priority
- [ ] TaskService com lógica completa
- [ ] Filtros avançados funcionando
- [ ] Task history (audit log) implementado
- [ ] Progress entries funcionando
- [ ] Task notes CRUD completo
- [ ] Statistics endpoint
- [ ] Testes manuais passando
- [ ] Documentação Swagger atualizada

---

## 🚀 Próximo Passo

CRUD de Tasks completo com audit log! 🎉

**Próximo:** [07-TIMER-SYSTEM.md](07-TIMER-SYSTEM.md) - Implementar Sistema de Timer

---

**Tempo gasto:** ~5-6 horas
**Próxima sessão:** Sistema de Timer
