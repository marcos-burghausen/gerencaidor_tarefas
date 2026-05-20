# Guia 07: Sistema de Timer e Time Tracking (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

1. Criar models para Time Entries
2. Implementar Timer Service com lógica assíncrona
3. Criar endpoints de timer (start, stop, pause)
4. Implementar detecção de overlaps
5. Adicionar timer global por usuário
6. Criar relatórios de tempo
7. Integrar com Work Hours

**Tempo estimado:** 5-6 horas
**Dificuldade:** Alta (lógica temporal complexa)

---

## 📚 ANTES DE COMEÇAR - Estude Isto

### Date/Time em Python (1 hora) ⭐⭐⭐

- [datetime module](https://docs.python.org/3/library/datetime.html)
- [Working with Timezones](https://docs.python.org/3/library/zoneinfo.html)
- [pytz vs zoneinfo](https://blog.ganssle.io/articles/2018/03/pytz-fastest-footgun.html)

### Async Background Tasks (45 min) ⭐⭐

- [FastAPI Background Tasks](https://fastapi.tiangolo.com/tutorial/background-tasks/)
- [Celery with FastAPI](https://testdriven.io/blog/fastapi-and-celery/)

### Time Range Queries (30 min)

- [PostgreSQL TSRANGE](https://www.postgresql.org/docs/current/rangetypes.html)
- [Overlapping Time Ranges](https://stackoverflow.com/questions/325933/determine-whether-two-date-ranges-overlap)

**📹 Vídeos Recomendados:**

- [Time Tracking App Tutorial](https://www.youtube.com/watch?v=jTzIHwMq0nI) (50 min)
- [Timezone Handling Best Practices](https://www.youtube.com/watch?v=vJ0CUfKEE8Q) (30 min)

---

## 📝 Etapa 1: Schemas para Time Entries

### 1.1 Criar app/schemas/time_entry.py

```python
"""Time entry schemas."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, validator


# ============================================================================
# TIME ENTRY SCHEMAS
# ============================================================================

class TimeEntryBase(BaseModel):
    """Base time entry schema."""
    task_id: int = Field(..., description="Task ID")
    description: Optional[str] = Field(None, max_length=500, description="Entry description")


class TimeEntryStart(BaseModel):
    """Schema for starting a timer."""
    task_id: int = Field(..., description="Task ID to track time for")
    description: Optional[str] = Field(None, max_length=500, description="What you're working on")


class TimeEntryStop(BaseModel):
    """Schema for stopping a timer."""
    description: Optional[str] = Field(None, max_length=500, description="Final description")


class TimeEntryManual(BaseModel):
    """Schema for manual time entry."""
    task_id: int = Field(..., description="Task ID")
    start_time: datetime = Field(..., description="Start time (ISO format with timezone)")
    end_time: datetime = Field(..., description="End time (ISO format with timezone)")
    description: Optional[str] = Field(None, max_length=500)

    @validator('end_time')
    def validate_end_time(cls, v, values):
        """Ensure end_time is after start_time."""
        if 'start_time' in values and v <= values['start_time']:
            raise ValueError('end_time must be after start_time')
        return v

    @validator('end_time')
    def validate_duration(cls, v, values):
        """Ensure duration is reasonable (max 24 hours)."""
        if 'start_time' in values:
            duration = v - values['start_time']
            if duration.total_seconds() > 24 * 3600:
                raise ValueError('Duration cannot exceed 24 hours')
        return v


class TimeEntryUpdate(BaseModel):
    """Schema for updating time entry."""
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    description: Optional[str] = Field(None, max_length=500)

    @validator('end_time')
    def validate_times(cls, v, values):
        """Validate time range if both provided."""
        if v and 'start_time' in values and values['start_time']:
            if v <= values['start_time']:
                raise ValueError('end_time must be after start_time')
        return v


class TimeEntryResponse(BaseModel):
    """Schema for time entry response."""
    id: int
    task_id: int
    user_id: int
    start_time: datetime
    end_time: Optional[datetime]
    duration_minutes: Optional[int]
    description: Optional[str]
    is_running: bool
    created_at: datetime
    updated_at: datetime

    # Related data
    task_title: Optional[str] = None
    project_id: Optional[int] = None
    project_name: Optional[str] = None
    project_color: Optional[str] = None

    class Config:
        orm_mode = True


class ActiveTimerResponse(BaseModel):
    """Response for active timer."""
    entry: TimeEntryResponse
    elapsed_minutes: int
    elapsed_seconds: int


# ============================================================================
# TIME REPORT SCHEMAS
# ============================================================================

class TimeReportFilters(BaseModel):
    """Filters for time reports."""
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    project_id: Optional[int] = None
    task_id: Optional[int] = None
    user_id: Optional[int] = None


class TimeReportEntry(BaseModel):
    """Single entry in time report."""
    date: str
    task_id: int
    task_title: str
    project_id: int
    project_name: str
    total_minutes: int
    entries_count: int


class TimeReportSummary(BaseModel):
    """Time report summary."""
    total_minutes: int
    total_hours: float
    total_entries: int
    unique_tasks: int
    unique_projects: int
    by_project: dict  # project_id -> minutes
    by_task: dict     # task_id -> minutes
    by_date: dict     # date -> minutes
    entries: list[TimeReportEntry]


class DailyTimeStats(BaseModel):
    """Daily time statistics."""
    date: str
    total_minutes: int
    entries_count: int
    projects_count: int
    tasks_count: int
    hourly_breakdown: list[int]  # 24 integers (minutes per hour)
```

---

## 🏗️ Etapa 2: Timer Service Complexo

### 2.1 Criar app/services/timer_service.py

```python
"""Timer service with time tracking logic."""
from datetime import datetime, timedelta
from typing import List, Optional, Tuple, Dict
from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from zoneinfo import ZoneInfo

from app.models.time_entry import TimeEntry
from app.models.task import Task
from app.models.project import Project
from app.schemas.time_entry import (
    TimeEntryStart,
    TimeEntryManual,
    TimeEntryUpdate,
    TimeReportFilters
)
from app.core.exceptions import (
    NotFoundException,
    ForbiddenException,
    ValidationException,
    ConflictException
)
from app.services.task_service import TaskService
from app.config import settings


class TimerService:
    """Service for timer and time tracking operations."""

    # Timezone for Brazil (UTC-3)
    TIMEZONE = ZoneInfo(settings.TIMEZONE)

    @staticmethod
    async def start_timer(
        db: AsyncSession,
        timer_data: TimeEntryStart,
        user_id: int
    ) -> TimeEntry:
        """
        Start a new timer.

        Args:
            db: Database session
            timer_data: Timer start data
            user_id: User ID

        Returns:
            Created time entry (running)

        Raises:
            ConflictException: If user already has running timer
            ForbiddenException: If no access to task
        """
        # Check if user already has running timer
        existing_timer = await TimerService.get_active_timer(db, user_id)
        if existing_timer:
            raise ConflictException(
                "You already have a running timer. Stop it before starting a new one.",
                {"active_timer_id": existing_timer.id}
            )

        # Check task access
        await TaskService.get_by_id(db, timer_data.task_id, user_id)

        # Create time entry
        now = datetime.now(TimerService.TIMEZONE)

        entry = TimeEntry(
            task_id=timer_data.task_id,
            user_id=user_id,
            start_time=now,
            description=timer_data.description,
            is_running=True
        )

        db.add(entry)
        await db.commit()
        await db.refresh(entry)

        return entry

    @staticmethod
    async def stop_timer(
        db: AsyncSession,
        entry_id: int,
        user_id: int,
        description: Optional[str] = None
    ) -> TimeEntry:
        """
        Stop a running timer.

        Args:
            db: Database session
            entry_id: Time entry ID
            user_id: User ID
            description: Optional final description

        Returns:
            Updated time entry (stopped)

        Raises:
            NotFoundException: If entry not found
            ForbiddenException: If not owner
            ValidationException: If timer not running
        """
        entry = await db.get(TimeEntry, entry_id)

        if not entry:
            raise NotFoundException("TimeEntry", entry_id)

        if entry.user_id != user_id:
            raise ForbiddenException("You can only stop your own timers")

        if not entry.is_running:
            raise ValidationException("Timer is not running", {"is_running": False})

        # Stop timer
        now = datetime.now(TimerService.TIMEZONE)
        entry.end_time = now
        entry.is_running = False

        # Calculate duration
        duration = now - entry.start_time
        entry.duration_minutes = int(duration.total_seconds() / 60)

        # Update description if provided
        if description:
            entry.description = description

        await db.commit()
        await db.refresh(entry)

        return entry

    @staticmethod
    async def get_active_timer(
        db: AsyncSession,
        user_id: int
    ) -> Optional[TimeEntry]:
        """
        Get user's active timer (if any).

        Args:
            db: Database session
            user_id: User ID

        Returns:
            Active time entry or None
        """
        result = await db.execute(
            select(TimeEntry)
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.is_running == True
                )
            )
            .options(
                selectinload(TimeEntry.task).selectinload(Task.project)
            )
        )

        return result.scalar_one_or_none()

    @staticmethod
    async def create_manual_entry(
        db: AsyncSession,
        entry_data: TimeEntryManual,
        user_id: int
    ) -> TimeEntry:
        """
        Create a manual time entry.

        Args:
            db: Database session
            entry_data: Manual entry data
            user_id: User ID

        Returns:
            Created time entry

        Raises:
            ConflictException: If overlaps with existing entry
        """
        # Check task access
        await TaskService.get_by_id(db, entry_data.task_id, user_id)

        # Check for overlaps
        overlaps = await TimerService._check_overlaps(
            db, user_id, entry_data.start_time, entry_data.end_time
        )

        if overlaps:
            raise ConflictException(
                "Time entry overlaps with existing entries",
                {"overlapping_entries": [e.id for e in overlaps]}
            )

        # Calculate duration
        duration = entry_data.end_time - entry_data.start_time
        duration_minutes = int(duration.total_seconds() / 60)

        # Create entry
        entry = TimeEntry(
            task_id=entry_data.task_id,
            user_id=user_id,
            start_time=entry_data.start_time,
            end_time=entry_data.end_time,
            duration_minutes=duration_minutes,
            description=entry_data.description,
            is_running=False
        )

        db.add(entry)
        await db.commit()
        await db.refresh(entry)

        return entry

    @staticmethod
    async def update_entry(
        db: AsyncSession,
        entry_id: int,
        entry_data: TimeEntryUpdate,
        user_id: int
    ) -> TimeEntry:
        """
        Update time entry.

        Args:
            db: Database session
            entry_id: Entry ID
            entry_data: Update data
            user_id: User ID

        Returns:
            Updated entry
        """
        entry = await db.get(TimeEntry, entry_id)

        if not entry:
            raise NotFoundException("TimeEntry", entry_id)

        if entry.user_id != user_id:
            raise ForbiddenException("You can only update your own entries")

        if entry.is_running:
            raise ValidationException("Cannot update running timer. Stop it first.")

        # Update fields
        update_data = entry_data.dict(exclude_unset=True)

        for field, value in update_data.items():
            setattr(entry, field, value)

        # Recalculate duration if times changed
        if entry.start_time and entry.end_time:
            duration = entry.end_time - entry.start_time
            entry.duration_minutes = int(duration.total_seconds() / 60)

        await db.commit()
        await db.refresh(entry)

        return entry

    @staticmethod
    async def delete_entry(
        db: AsyncSession,
        entry_id: int,
        user_id: int
    ) -> None:
        """Delete time entry (only if not running)."""
        entry = await db.get(TimeEntry, entry_id)

        if not entry:
            raise NotFoundException("TimeEntry", entry_id)

        if entry.user_id != user_id:
            raise ForbiddenException("You can only delete your own entries")

        if entry.is_running:
            raise ValidationException("Cannot delete running timer. Stop it first.")

        await db.delete(entry)
        await db.commit()

    @staticmethod
    async def list_entries(
        db: AsyncSession,
        user_id: int,
        filters: Optional[TimeReportFilters] = None,
        page: int = 1,
        per_page: int = 50
    ) -> Tuple[List[TimeEntry], int]:
        """
        List time entries with filters.

        Args:
            db: Database session
            user_id: User ID
            filters: Filter options
            page: Page number
            per_page: Items per page

        Returns:
            Tuple of (entries list, total count)
        """
        query = (
            select(TimeEntry)
            .where(TimeEntry.user_id == user_id)
            .options(
                selectinload(TimeEntry.task).selectinload(Task.project)
            )
        )

        # Apply filters
        if filters:
            if filters.start_date:
                query = query.where(TimeEntry.start_time >= filters.start_date)

            if filters.end_date:
                query = query.where(TimeEntry.start_time <= filters.end_date)

            if filters.project_id:
                query = query.join(Task).where(Task.project_id == filters.project_id)

            if filters.task_id:
                query = query.where(TimeEntry.task_id == filters.task_id)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await db.scalar(count_query)

        # Apply pagination
        query = query.order_by(TimeEntry.start_time.desc())
        offset = (page - 1) * per_page
        query = query.offset(offset).limit(per_page)

        # Execute
        result = await db.execute(query)
        entries = result.scalars().all()

        return entries, total

    # ========================================================================
    # REPORTS
    # ========================================================================

    @staticmethod
    async def get_time_report(
        db: AsyncSession,
        user_id: int,
        filters: Optional[TimeReportFilters] = None
    ) -> Dict:
        """
        Generate time report with statistics.

        Args:
            db: Database session
            user_id: User ID
            filters: Report filters

        Returns:
            Report data with aggregations
        """
        # Get all entries matching filters
        entries, _ = await TimerService.list_entries(
            db, user_id, filters, page=1, per_page=10000  # Get all
        )

        if not entries:
            return {
                "total_minutes": 0,
                "total_hours": 0.0,
                "total_entries": 0,
                "unique_tasks": 0,
                "unique_projects": 0,
                "by_project": {},
                "by_task": {},
                "by_date": {},
                "entries": []
            }

        # Calculate aggregations
        total_minutes = sum(e.duration_minutes or 0 for e in entries)
        total_hours = total_minutes / 60

        unique_tasks = len(set(e.task_id for e in entries))
        unique_projects = len(set(e.task.project_id for e in entries if e.task))

        # By project
        by_project = {}
        for entry in entries:
            if entry.task and entry.task.project:
                proj_id = entry.task.project_id
                by_project[proj_id] = by_project.get(proj_id, 0) + (entry.duration_minutes or 0)

        # By task
        by_task = {}
        for entry in entries:
            task_id = entry.task_id
            by_task[task_id] = by_task.get(task_id, 0) + (entry.duration_minutes or 0)

        # By date
        by_date = {}
        for entry in entries:
            date_key = entry.start_time.date().isoformat()
            by_date[date_key] = by_date.get(date_key, 0) + (entry.duration_minutes or 0)

        # Detailed entries
        report_entries = []
        for entry in entries:
            report_entries.append({
                "date": entry.start_time.date().isoformat(),
                "task_id": entry.task_id,
                "task_title": entry.task.title if entry.task else "Unknown",
                "project_id": entry.task.project_id if entry.task else None,
                "project_name": entry.task.project.name if entry.task and entry.task.project else "Unknown",
                "total_minutes": entry.duration_minutes or 0,
                "entries_count": 1
            })

        return {
            "total_minutes": total_minutes,
            "total_hours": round(total_hours, 2),
            "total_entries": len(entries),
            "unique_tasks": unique_tasks,
            "unique_projects": unique_projects,
            "by_project": by_project,
            "by_task": by_task,
            "by_date": by_date,
            "entries": report_entries
        }

    @staticmethod
    async def get_daily_stats(
        db: AsyncSession,
        user_id: int,
        date: datetime
    ) -> Dict:
        """
        Get time statistics for a specific day.

        Returns hourly breakdown (24 hours).
        """
        # Start and end of day
        start_of_day = date.replace(hour=0, minute=0, second=0, microsecond=0)
        end_of_day = start_of_day + timedelta(days=1)

        # Get entries for the day
        result = await db.execute(
            select(TimeEntry)
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.start_time >= start_of_day,
                    TimeEntry.start_time < end_of_day,
                    TimeEntry.is_running == False
                )
            )
            .options(selectinload(TimeEntry.task))
        )

        entries = result.scalars().all()

        if not entries:
            return {
                "date": date.date().isoformat(),
                "total_minutes": 0,
                "entries_count": 0,
                "projects_count": 0,
                "tasks_count": 0,
                "hourly_breakdown": [0] * 24
            }

        # Calculate hourly breakdown
        hourly_minutes = [0] * 24

        for entry in entries:
            if not entry.end_time:
                continue

            # Iterate through each minute of the entry
            current = entry.start_time
            while current < entry.end_time:
                hour = current.astimezone(TimerService.TIMEZONE).hour
                hourly_minutes[hour] += 1
                current += timedelta(minutes=1)

        # Calculate stats
        total_minutes = sum(e.duration_minutes or 0 for e in entries)
        unique_tasks = len(set(e.task_id for e in entries))
        unique_projects = len(set(e.task.project_id for e in entries if e.task))

        return {
            "date": date.date().isoformat(),
            "total_minutes": total_minutes,
            "entries_count": len(entries),
            "projects_count": unique_projects,
            "tasks_count": unique_tasks,
            "hourly_breakdown": hourly_minutes
        }

    # ========================================================================
    # HELPERS
    # ========================================================================

    @staticmethod
    async def _check_overlaps(
        db: AsyncSession,
        user_id: int,
        start_time: datetime,
        end_time: datetime,
        exclude_id: Optional[int] = None
    ) -> List[TimeEntry]:
        """
        Check for overlapping time entries.

        Returns list of overlapping entries.
        """
        query = (
            select(TimeEntry)
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.is_running == False,
                    or_(
                        # New entry starts during existing entry
                        and_(
                            TimeEntry.start_time <= start_time,
                            TimeEntry.end_time > start_time
                        ),
                        # New entry ends during existing entry
                        and_(
                            TimeEntry.start_time < end_time,
                            TimeEntry.end_time >= end_time
                        ),
                        # New entry completely contains existing entry
                        and_(
                            TimeEntry.start_time >= start_time,
                            TimeEntry.end_time <= end_time
                        )
                    )
                )
            )
        )

        if exclude_id:
            query = query.where(TimeEntry.id != exclude_id)

        result = await db.execute(query)
        return result.scalars().all()
```

---

## 🛣️ Etapa 3: Criar Endpoints de Timer

### 3.1 Criar app/api/v1/timer.py

```python
"""Timer and time tracking endpoints."""
from datetime import datetime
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
from app.schemas.time_entry import (
    TimeEntryStart,
    TimeEntryStop,
    TimeEntryManual,
    TimeEntryUpdate,
    TimeEntryResponse,
    ActiveTimerResponse,
    TimeReportFilters,
    TimeReportSummary,
    DailyTimeStats
)
from app.services.timer_service import TimerService

router = APIRouter()


# ============================================================================
# TIMER CONTROL
# ============================================================================

@router.post(
    "/start",
    response_model=DataResponse[TimeEntryResponse],
    status_code=status.HTTP_201_CREATED
)
async def start_timer(
    timer_data: TimeEntryStart,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Start a new timer.

    Only one timer can be running at a time per user.
    """
    entry = await TimerService.start_timer(db, timer_data, current_user.id)

    return DataResponse(
        message="Timer started successfully",
        data=entry
    )


@router.post(
    "/{entry_id}/stop",
    response_model=DataResponse[TimeEntryResponse]
)
async def stop_timer(
    entry_id: int,
    stop_data: TimeEntryStop,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Stop a running timer.

    Calculates duration and saves the entry.
    """
    entry = await TimerService.stop_timer(
        db, entry_id, current_user.id, stop_data.description
    )

    return DataResponse(
        message="Timer stopped successfully",
        data=entry
    )


@router.get(
    "/active",
    response_model=DataResponse[ActiveTimerResponse]
)
async def get_active_timer(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get currently active timer (if any).

    Returns null if no timer is running.
    """
    entry = await TimerService.get_active_timer(db, current_user.id)

    if not entry:
        return DataResponse(data=None)

    # Calculate elapsed time
    now = datetime.now(TimerService.TIMEZONE)
    elapsed = now - entry.start_time
    elapsed_minutes = int(elapsed.total_seconds() / 60)
    elapsed_seconds = int(elapsed.total_seconds())

    return DataResponse(
        data={
            "entry": entry,
            "elapsed_minutes": elapsed_minutes,
            "elapsed_seconds": elapsed_seconds
        }
    )


# ============================================================================
# TIME ENTRIES CRUD
# ============================================================================

@router.post(
    "/entries",
    response_model=DataResponse[TimeEntryResponse],
    status_code=status.HTTP_201_CREATED
)
async def create_manual_entry(
    entry_data: TimeEntryManual,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a manual time entry (past time).

    Validates that it doesn't overlap with existing entries.
    """
    entry = await TimerService.create_manual_entry(db, entry_data, current_user.id)

    return DataResponse(
        message="Time entry created successfully",
        data=entry
    )


@router.get(
    "/entries",
    response_model=PaginatedResponse[TimeEntryResponse]
)
async def list_time_entries(
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=200),
    start_date: datetime = Query(None),
    end_date: datetime = Query(None),
    project_id: int = Query(None),
    task_id: int = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List all time entries for current user.

    Supports filtering by date range, project, task.
    """
    filters = TimeReportFilters(
        start_date=start_date,
        end_date=end_date,
        project_id=project_id,
        task_id=task_id
    )

    entries, total = await TimerService.list_entries(
        db, current_user.id, filters, page, per_page
    )

    total_pages = (total + per_page - 1) // per_page

    return PaginatedResponse(
        data=entries,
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
    "/entries/{entry_id}",
    response_model=DataResponse[TimeEntryResponse]
)
async def get_time_entry(
    entry_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get time entry by ID."""
    entry = await db.get(TimeEntry, entry_id)

    if not entry or entry.user_id != current_user.id:
        raise NotFoundException("TimeEntry", entry_id)

    return DataResponse(data=entry)


@router.patch(
    "/entries/{entry_id}",
    response_model=DataResponse[TimeEntryResponse]
)
async def update_time_entry(
    entry_id: int,
    entry_data: TimeEntryUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update time entry.

    Cannot update running timers.
    """
    entry = await TimerService.update_entry(db, entry_id, entry_data, current_user.id)

    return DataResponse(
        message="Time entry updated successfully",
        data=entry
    )


@router.delete(
    "/entries/{entry_id}",
    response_model=SuccessResponse
)
async def delete_time_entry(
    entry_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete time entry.

    Cannot delete running timers.
    """
    await TimerService.delete_entry(db, entry_id, current_user.id)

    return SuccessResponse(message="Time entry deleted successfully")


# ============================================================================
# REPORTS
# ============================================================================

@router.get(
    "/report",
    response_model=DataResponse[TimeReportSummary]
)
async def get_time_report(
    start_date: datetime = Query(None),
    end_date: datetime = Query(None),
    project_id: int = Query(None),
    task_id: int = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get time tracking report with aggregations.

    Includes:
    - Total time
    - Time by project
    - Time by task
    - Time by date
    - Detailed entries
    """
    filters = TimeReportFilters(
        start_date=start_date,
        end_date=end_date,
        project_id=project_id,
        task_id=task_id
    )

    report = await TimerService.get_time_report(db, current_user.id, filters)

    return DataResponse(data=report)


@router.get(
    "/daily/{date}",
    response_model=DataResponse[DailyTimeStats]
)
async def get_daily_stats(
    date: str = Query(..., description="Date in YYYY-MM-DD format"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get time statistics for a specific day.

    Includes hourly breakdown (24 hours).
    """
    # Parse date
    try:
        date_obj = datetime.strptime(date, "%Y-%m-%d")
    except ValueError:
        raise ValidationException("Invalid date format. Use YYYY-MM-DD")

    stats = await TimerService.get_daily_stats(db, current_user.id, date_obj)

    return DataResponse(data=stats)
```

### 3.2 Registrar router

```python
# Em app/main.py:
from app.api.v1 import auth, health, projects, tasks, timer

app.include_router(timer.router, prefix=f"{settings.API_V1_PREFIX}/timer", tags=["timer"])
```

---

## ✅ Checklist de Conclusão

- [ ] Time Entry models criados
- [ ] Timer Service com lógica assíncrona
- [ ] Start/Stop timer funcionando
- [ ] Active timer endpoint
- [ ] Manual entries com validação
- [ ] Overlap detection implementado
- [ ] Time reports com agregações
- [ ] Daily stats com hourly breakdown
- [ ] Testes manuais passando

---

## 🚀 Próximo Passo

Sistema de Timer completo! 🎉

**Próximo:** [08-WORK-HOURS.md](08-WORK-HOURS.md) - Cálculo de Horas Trabalhadas

---

**Tempo gasto:** ~5-6 horas
**Próxima sessão:** Work Hours Calculation
