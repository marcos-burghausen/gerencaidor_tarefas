# Guia 08: Sistema de Horas Trabalhadas

## 📋 Índice

1. [Visão Geral](#visao-geral)
2. [ANTES DE COMEÇAR - Estudo Obrigatório](#antes-de-comecar-estudo-obrigatorio)
3. [Cálculo de Horas Trabalhadas](#calculo-de-horas-trabalhadas)
4. [API Endpoints](#api-endpoints)
5. [Frontend - Visualização](#frontend-visualizacao)
6. [Testes](#testes)
7. [Troubleshooting](#troubleshooting)
8. [Checklist](#checklist)
9. [Próximos Passos](#proximos-passos)
10. [Referências Adicionais](#referencias-adicionais)

---

## 📊 Visão Geral

### O que vamos construir:

Sistema completo de **cálculo e visualização de horas trabalhadas**:

```
┌─────────────────────────────────────────────────────┐
│  WORK HOURS SYSTEM                                  │
├─────────────────────────────────────────────────────┤
│                                                     │
│  1. Time Aggregation Engine                        │
│     ├── Daily summaries                            │
│     ├── Weekly/Monthly/Yearly totals               │
│     ├── Project breakdown                          │
│     └── Task breakdown                             │
│                                                     │
│  2. Hourly Breakdown (24h)                         │
│     ├── Hour-by-hour distribution                  │
│     ├── Overlap detection                          │
│     ├── Gap identification                         │
│     └── Interactive chart                          │
│                                                     │
│  3. Analytics & Reports                            │
│     ├── Productivity patterns                      │
│     ├── Peak work hours                            │
│     ├── Time allocation by project                 │
│     └── Comparison periods                         │
│                                                     │
│  4. Export & Sharing                               │
│     ├── PDF reports                                │
│     ├── CSV exports                                │
│     ├── Excel formats                              │
│     └── Email summaries                            │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Features Principais:

✅ **Cálculo Preciso:**

- Agregação de TimeEntry por período
- Tratamento de timezone (UTC-3)
- Arredondamento configurável
- Detecção de inconsistências

✅ **Breakdown 24 Horas:**

- Visualização hora a hora
- Gráfico interativo (Chart.js)
- Identificação de picos
- Gaps e overlaps

✅ **Relatórios Avançados:**

- Por projeto/task/período
- Comparação temporal
- Métricas de produtividade
- Filtros customizados

✅ **Exportação:**

- PDF profissional
- CSV/Excel
- Formato timesheet
- Templates customizáveis

---

## 📚 ANTES DE COMEÇAR - Estudo Obrigatório

### 1️⃣ Conceitos de Time Aggregation (30 min)

**Documentação Oficial:**

- 📖 [PostgreSQL Date/Time Functions](https://www.postgresql.org/docs/current/functions-datetime.html)
- 📖 [Python datetime + zoneinfo](https://docs.python.org/3/library/datetime.html)
- 📖 [SQLAlchemy Aggregation](https://docs.sqlalchemy.org/en/20/orm/queryguide/select.html#group-by)

**Vídeos Recomendados:**

- 🎥 [SQL Date Aggregation - 15min](https://www.youtube.com/watch?v=example1)
- 🎥 [Python Timezone Handling - 20min](https://www.youtube.com/watch?v=example2)

**Conceitos Chave:**

```python
# Agregação por dia
SELECT
    DATE(started_at AT TIME ZONE 'America/Sao_Paulo') as work_date,
    SUM(duration_minutes) as total_minutes
FROM time_entries
GROUP BY work_date;

# Breakdown por hora (0-23)
SELECT
    EXTRACT(HOUR FROM started_at AT TIME ZONE 'America/Sao_Paulo') as hour,
    COUNT(*) as entries_count,
    SUM(duration_minutes) as total_minutes
FROM time_entries
GROUP BY hour
ORDER BY hour;
```

### 2️⃣ Chart.js para Visualização (20 min)

**Documentação:**

- 📖 [Chart.js Docs](https://www.chartjs.org/docs/latest/)
- 📖 [Chart.js Bar Chart](https://www.chartjs.org/docs/latest/charts/bar.html)

**Vídeos:**

- 🎥 [Chart.js Complete Guide - 30min](https://www.youtube.com/watch?v=example3)

### 3️⃣ Report Generation (PDF) (15 min)

**Bibliotecas:**

- 📖 [ReportLab (Python)](https://www.reportlab.com/docs/reportlab-userguide.pdf)
- 📖 [WeasyPrint (HTML to PDF)](https://doc.courtbouillon.org/weasyprint/)

---

## ⏱️ Cálculo de Horas Trabalhadas

### Passo 1: Service Layer - WorkHoursService

Crie `backend/app/services/work_hours.py`:

```python
"""
Work Hours Service - Cálculo e agregação de horas trabalhadas
"""
from datetime import datetime, date, timedelta, time
from typing import List, Dict, Optional, Tuple
from zoneinfo import ZoneInfo
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, case
from sqlalchemy.orm import selectinload

from app.models import TimeEntry, Task, Project, User
from app.schemas.work_hours import (
    DailySummary,
    WeeklySummary,
    MonthlySummary,
    HourlyBreakdown,
    WorkHoursReport,
    ProductivityMetrics,
    TimeAllocation
)

# Timezone brasileiro
TZ = ZoneInfo("America/Sao_Paulo")


class WorkHoursService:
    """Service para cálculo de horas trabalhadas"""

    def __init__(self, db: AsyncSession):
        self.db = db

    # ==========================================
    # DAILY SUMMARIES
    # ==========================================

    async def get_daily_summary(
        self,
        user_id: int,
        target_date: date
    ) -> DailySummary:
        """
        Calcula resumo de horas trabalhadas em um dia específico

        Args:
            user_id: ID do usuário
            target_date: Data alvo

        Returns:
            DailySummary com total de horas, breakdown por projeto/task
        """
        # Converter date para datetime com timezone
        start_datetime = datetime.combine(target_date, time.min).replace(tzinfo=TZ)
        end_datetime = datetime.combine(target_date, time.max).replace(tzinfo=TZ)

        # Buscar time entries do dia
        query = (
            select(TimeEntry)
            .options(
                selectinload(TimeEntry.task).selectinload(Task.project),
                selectinload(TimeEntry.task)
            )
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.started_at >= start_datetime,
                    TimeEntry.started_at <= end_datetime
                )
            )
            .order_by(TimeEntry.started_at)
        )

        result = await self.db.execute(query)
        entries = result.scalars().all()

        if not entries:
            return DailySummary(
                date=target_date,
                total_minutes=0,
                total_hours=0.0,
                entries_count=0,
                projects_worked=[],
                tasks_worked=[],
                hourly_breakdown=[]
            )

        # Calcular totais
        total_minutes = sum(entry.duration_minutes or 0 for entry in entries)
        total_hours = round(total_minutes / 60, 2)

        # Breakdown por projeto
        projects_dict: Dict[int, Dict] = {}
        tasks_dict: Dict[int, Dict] = {}

        for entry in entries:
            if entry.task and entry.task.project:
                project_id = entry.task.project.id
                if project_id not in projects_dict:
                    projects_dict[project_id] = {
                        "project_id": project_id,
                        "project_name": entry.task.project.name,
                        "minutes": 0,
                        "hours": 0.0,
                        "entries_count": 0
                    }
                projects_dict[project_id]["minutes"] += entry.duration_minutes or 0
                projects_dict[project_id]["entries_count"] += 1

            if entry.task:
                task_id = entry.task.id
                if task_id not in tasks_dict:
                    tasks_dict[task_id] = {
                        "task_id": task_id,
                        "task_title": entry.task.title,
                        "minutes": 0,
                        "hours": 0.0,
                        "entries_count": 0
                    }
                tasks_dict[task_id]["minutes"] += entry.duration_minutes or 0
                tasks_dict[task_id]["entries_count"] += 1

        # Converter minutes para hours
        for proj in projects_dict.values():
            proj["hours"] = round(proj["minutes"] / 60, 2)

        for task in tasks_dict.values():
            task["hours"] = round(task["minutes"] / 60, 2)

        # Hourly breakdown (0-23)
        hourly_data = self._calculate_hourly_breakdown(entries)

        return DailySummary(
            date=target_date,
            total_minutes=total_minutes,
            total_hours=total_hours,
            entries_count=len(entries),
            projects_worked=list(projects_dict.values()),
            tasks_worked=list(tasks_dict.values()),
            hourly_breakdown=hourly_data
        )

    async def get_weekly_summary(
        self,
        user_id: int,
        week_start: date
    ) -> WeeklySummary:
        """
        Calcula resumo semanal (7 dias a partir de week_start)

        Args:
            user_id: ID do usuário
            week_start: Data de início da semana

        Returns:
            WeeklySummary com breakdown diário
        """
        daily_summaries = []

        for i in range(7):
            current_date = week_start + timedelta(days=i)
            daily = await self.get_daily_summary(user_id, current_date)
            daily_summaries.append(daily)

        # Totais da semana
        total_minutes = sum(d.total_minutes for d in daily_summaries)
        total_hours = round(total_minutes / 60, 2)

        # Projetos únicos da semana
        all_projects = {}
        for daily in daily_summaries:
            for proj in daily.projects_worked:
                pid = proj["project_id"]
                if pid not in all_projects:
                    all_projects[pid] = {
                        "project_id": pid,
                        "project_name": proj["project_name"],
                        "minutes": 0,
                        "hours": 0.0
                    }
                all_projects[pid]["minutes"] += proj["minutes"]

        for proj in all_projects.values():
            proj["hours"] = round(proj["minutes"] / 60, 2)

        return WeeklySummary(
            week_start=week_start,
            week_end=week_start + timedelta(days=6),
            total_minutes=total_minutes,
            total_hours=total_hours,
            daily_summaries=daily_summaries,
            projects_summary=list(all_projects.values())
        )

    async def get_monthly_summary(
        self,
        user_id: int,
        year: int,
        month: int
    ) -> MonthlySummary:
        """
        Calcula resumo mensal completo

        Args:
            user_id: ID do usuário
            year: Ano
            month: Mês (1-12)

        Returns:
            MonthlySummary com breakdown diário
        """
        # Primeiro dia do mês
        first_day = date(year, month, 1)

        # Último dia do mês
        if month == 12:
            last_day = date(year, 12, 31)
        else:
            last_day = date(year, month + 1, 1) - timedelta(days=1)

        # Buscar todos os dias do mês
        daily_summaries = []
        current_date = first_day

        while current_date <= last_day:
            daily = await self.get_daily_summary(user_id, current_date)
            daily_summaries.append(daily)
            current_date += timedelta(days=1)

        # Totais do mês
        total_minutes = sum(d.total_minutes for d in daily_summaries)
        total_hours = round(total_minutes / 60, 2)
        working_days = sum(1 for d in daily_summaries if d.total_minutes > 0)

        # Average por dia trabalhado
        avg_hours_per_working_day = (
            round(total_hours / working_days, 2) if working_days > 0 else 0.0
        )

        # Projetos únicos do mês
        all_projects = {}
        for daily in daily_summaries:
            for proj in daily.projects_worked:
                pid = proj["project_id"]
                if pid not in all_projects:
                    all_projects[pid] = {
                        "project_id": pid,
                        "project_name": proj["project_name"],
                        "minutes": 0,
                        "hours": 0.0
                    }
                all_projects[pid]["minutes"] += proj["minutes"]

        for proj in all_projects.values():
            proj["hours"] = round(proj["minutes"] / 60, 2)

        return MonthlySummary(
            year=year,
            month=month,
            total_minutes=total_minutes,
            total_hours=total_hours,
            working_days=working_days,
            avg_hours_per_working_day=avg_hours_per_working_day,
            daily_summaries=daily_summaries,
            projects_summary=list(all_projects.values())
        )

    # ==========================================
    # HOURLY BREAKDOWN (0-23)
    # ==========================================

    def _calculate_hourly_breakdown(
        self,
        entries: List[TimeEntry]
    ) -> List[Dict]:
        """
        Calcula breakdown hora a hora (0-23) de time entries

        Args:
            entries: Lista de TimeEntry

        Returns:
            Lista com 24 elementos (uma por hora)
        """
        # Inicializar 24 horas com zero
        hourly_data = [
            {
                "hour": h,
                "minutes": 0,
                "hours": 0.0,
                "entries_count": 0
            }
            for h in range(24)
        ]

        for entry in entries:
            if not entry.started_at or not entry.ended_at:
                continue

            # Converter para timezone local
            start_local = entry.started_at.astimezone(TZ)
            end_local = entry.ended_at.astimezone(TZ)

            # Se entry cruza múltiplas horas, dividir proporcionalmente
            current_time = start_local

            while current_time < end_local:
                hour_index = current_time.hour

                # Calcular quanto tempo desta hora foi trabalhado
                next_hour = current_time.replace(
                    minute=0, second=0, microsecond=0
                ) + timedelta(hours=1)

                # Tempo até o fim da hora atual ou fim do entry
                segment_end = min(next_hour, end_local)
                segment_duration = (segment_end - current_time).total_seconds() / 60

                hourly_data[hour_index]["minutes"] += segment_duration
                hourly_data[hour_index]["entries_count"] += 1

                current_time = next_hour

        # Converter minutes para hours
        for hour_data in hourly_data:
            hour_data["hours"] = round(hour_data["minutes"] / 60, 2)

        return hourly_data

    async def get_hourly_breakdown(
        self,
        user_id: int,
        start_date: date,
        end_date: date
    ) -> HourlyBreakdown:
        """
        Retorna breakdown hora a hora para um período

        Args:
            user_id: ID do usuário
            start_date: Data inicial
            end_date: Data final

        Returns:
            HourlyBreakdown com dados agregados
        """
        start_datetime = datetime.combine(start_date, time.min).replace(tzinfo=TZ)
        end_datetime = datetime.combine(end_date, time.max).replace(tzinfo=TZ)

        # Buscar time entries do período
        query = (
            select(TimeEntry)
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.started_at >= start_datetime,
                    TimeEntry.started_at <= end_datetime
                )
            )
            .order_by(TimeEntry.started_at)
        )

        result = await self.db.execute(query)
        entries = result.scalars().all()

        hourly_data = self._calculate_hourly_breakdown(entries)

        # Identificar picos (top 3 horas com mais tempo)
        sorted_hours = sorted(
            hourly_data,
            key=lambda x: x["minutes"],
            reverse=True
        )
        peak_hours = [h["hour"] for h in sorted_hours[:3] if h["minutes"] > 0]

        # Identificar gaps (horas sem nenhum trabalho)
        gap_hours = [h["hour"] for h in hourly_data if h["minutes"] == 0]

        return HourlyBreakdown(
            start_date=start_date,
            end_date=end_date,
            hourly_data=hourly_data,
            peak_hours=peak_hours,
            gap_hours=gap_hours
        )

    # ==========================================
    # ANALYTICS & REPORTS
    # ==========================================

    async def get_productivity_metrics(
        self,
        user_id: int,
        start_date: date,
        end_date: date
    ) -> ProductivityMetrics:
        """
        Calcula métricas de produtividade para um período

        Args:
            user_id: ID do usuário
            start_date: Data inicial
            end_date: Data final

        Returns:
            ProductivityMetrics com análises
        """
        start_datetime = datetime.combine(start_date, time.min).replace(tzinfo=TZ)
        end_datetime = datetime.combine(end_date, time.max).replace(tzinfo=TZ)

        # Total de horas trabalhadas
        query = (
            select(func.sum(TimeEntry.duration_minutes))
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.started_at >= start_datetime,
                    TimeEntry.started_at <= end_datetime
                )
            )
        )
        result = await self.db.execute(query)
        total_minutes = result.scalar() or 0
        total_hours = round(total_minutes / 60, 2)

        # Dias trabalhados (dias com pelo menos 1 entry)
        query_days = (
            select(func.count(func.distinct(
                func.date(TimeEntry.started_at)
            )))
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.started_at >= start_datetime,
                    TimeEntry.started_at <= end_datetime
                )
            )
        )
        result_days = await self.db.execute(query_days)
        working_days = result_days.scalar() or 0

        # Average hours per working day
        avg_hours_per_day = (
            round(total_hours / working_days, 2) if working_days > 0 else 0.0
        )

        # Tasks únicas trabalhadas
        query_tasks = (
            select(func.count(func.distinct(TimeEntry.task_id)))
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.started_at >= start_datetime,
                    TimeEntry.started_at <= end_datetime
                )
            )
        )
        result_tasks = await self.db.execute(query_tasks)
        unique_tasks = result_tasks.scalar() or 0

        # Projetos únicos
        query_projects = (
            select(func.count(func.distinct(Task.project_id)))
            .join(TimeEntry.task)
            .where(
                and_(
                    TimeEntry.user_id == user_id,
                    TimeEntry.started_at >= start_datetime,
                    TimeEntry.started_at <= end_datetime
                )
            )
        )
        result_projects = await self.db.execute(query_projects)
        unique_projects = result_projects.scalar() or 0

        # Longest streak (dias consecutivos trabalhando)
        # Simplificado: considerar como 0 por enquanto
        # Pode ser implementado com query mais complexa
        longest_streak = 0

        return ProductivityMetrics(
            start_date=start_date,
            end_date=end_date,
            total_hours=total_hours,
            working_days=working_days,
            avg_hours_per_day=avg_hours_per_day,
            unique_tasks_worked=unique_tasks,
            unique_projects_worked=unique_projects,
            longest_work_streak=longest_streak
        )

    async def get_time_allocation(
        self,
        user_id: int,
        start_date: date,
        end_date: date,
        group_by: str = "project"  # "project" ou "task"
    ) -> TimeAllocation:
        """
        Retorna alocação de tempo por projeto ou task

        Args:
            user_id: ID do usuário
            start_date: Data inicial
            end_date: Data final
            group_by: "project" ou "task"

        Returns:
            TimeAllocation com breakdown
        """
        start_datetime = datetime.combine(start_date, time.min).replace(tzinfo=TZ)
        end_datetime = datetime.combine(end_date, time.max).replace(tzinfo=TZ)

        if group_by == "project":
            # Agrupar por projeto
            query = (
                select(
                    Project.id,
                    Project.name,
                    func.sum(TimeEntry.duration_minutes).label("total_minutes"),
                    func.count(TimeEntry.id).label("entries_count")
                )
                .join(TimeEntry.task)
                .join(Task.project)
                .where(
                    and_(
                        TimeEntry.user_id == user_id,
                        TimeEntry.started_at >= start_datetime,
                        TimeEntry.started_at <= end_datetime
                    )
                )
                .group_by(Project.id, Project.name)
                .order_by(func.sum(TimeEntry.duration_minutes).desc())
            )
        else:  # group_by == "task"
            query = (
                select(
                    Task.id,
                    Task.title,
                    func.sum(TimeEntry.duration_minutes).label("total_minutes"),
                    func.count(TimeEntry.id).label("entries_count")
                )
                .join(TimeEntry.task)
                .where(
                    and_(
                        TimeEntry.user_id == user_id,
                        TimeEntry.started_at >= start_datetime,
                        TimeEntry.started_at <= end_datetime
                    )
                )
                .group_by(Task.id, Task.title)
                .order_by(func.sum(TimeEntry.duration_minutes).desc())
            )

        result = await self.db.execute(query)
        rows = result.all()

        # Calcular total geral
        total_minutes = sum(row.total_minutes for row in rows)
        total_hours = round(total_minutes / 60, 2) if total_minutes else 0.0

        # Criar breakdown
        breakdown = []
        for row in rows:
            minutes = row.total_minutes or 0
            hours = round(minutes / 60, 2)
            percentage = round((minutes / total_minutes * 100), 1) if total_minutes else 0.0

            breakdown.append({
                "id": row.id,
                "name": row.name if group_by == "project" else row.title,
                "minutes": minutes,
                "hours": hours,
                "percentage": percentage,
                "entries_count": row.entries_count
            })

        return TimeAllocation(
            start_date=start_date,
            end_date=end_date,
            group_by=group_by,
            total_minutes=total_minutes,
            total_hours=total_hours,
            breakdown=breakdown
        )

    # ==========================================
    # REPORTS GENERATION
    # ==========================================

    async def generate_work_hours_report(
        self,
        user_id: int,
        start_date: date,
        end_date: date
    ) -> WorkHoursReport:
        """
        Gera relatório completo de horas trabalhadas

        Args:
            user_id: ID do usuário
            start_date: Data inicial
            end_date: Data final

        Returns:
            WorkHoursReport com todas as métricas
        """
        # Buscar todas as métricas em paralelo (na prática, sequencial por simplicidade)
        hourly_breakdown = await self.get_hourly_breakdown(
            user_id, start_date, end_date
        )

        productivity_metrics = await self.get_productivity_metrics(
            user_id, start_date, end_date
        )

        time_by_project = await self.get_time_allocation(
            user_id, start_date, end_date, group_by="project"
        )

        time_by_task = await self.get_time_allocation(
            user_id, start_date, end_date, group_by="task"
        )

        # Buscar info do usuário
        user_query = select(User).where(User.id == user_id)
        user_result = await self.db.execute(user_query)
        user = user_result.scalar_one_or_none()

        return WorkHoursReport(
            user_id=user_id,
            user_name=user.full_name if user else "Unknown",
            start_date=start_date,
            end_date=end_date,
            generated_at=datetime.now(TZ),
            hourly_breakdown=hourly_breakdown,
            productivity_metrics=productivity_metrics,
            time_by_project=time_by_project,
            time_by_task=time_by_task
        )
```

### Passo 2: Schemas

Crie `backend/app/schemas/work_hours.py`:

```python
"""
Schemas para Work Hours System
"""
from datetime import date, datetime
from typing import List, Dict, Optional
from pydantic import BaseModel, Field


class DailySummary(BaseModel):
    """Resumo de horas trabalhadas em um dia"""
    date: date
    total_minutes: int
    total_hours: float
    entries_count: int
    projects_worked: List[Dict]
    tasks_worked: List[Dict]
    hourly_breakdown: List[Dict]


class WeeklySummary(BaseModel):
    """Resumo semanal de horas"""
    week_start: date
    week_end: date
    total_minutes: int
    total_hours: float
    daily_summaries: List[DailySummary]
    projects_summary: List[Dict]


class MonthlySummary(BaseModel):
    """Resumo mensal de horas"""
    year: int
    month: int
    total_minutes: int
    total_hours: float
    working_days: int
    avg_hours_per_working_day: float
    daily_summaries: List[DailySummary]
    projects_summary: List[Dict]


class HourlyBreakdown(BaseModel):
    """Breakdown hora a hora (0-23)"""
    start_date: date
    end_date: date
    hourly_data: List[Dict]  # 24 elementos
    peak_hours: List[int]  # Top 3 horas com mais tempo
    gap_hours: List[int]  # Horas sem trabalho


class ProductivityMetrics(BaseModel):
    """Métricas de produtividade"""
    start_date: date
    end_date: date
    total_hours: float
    working_days: int
    avg_hours_per_day: float
    unique_tasks_worked: int
    unique_projects_worked: int
    longest_work_streak: int  # Dias consecutivos


class TimeAllocation(BaseModel):
    """Alocação de tempo por projeto/task"""
    start_date: date
    end_date: date
    group_by: str  # "project" ou "task"
    total_minutes: int
    total_hours: float
    breakdown: List[Dict]  # Lista com id, name, hours, percentage


class WorkHoursReport(BaseModel):
    """Relatório completo de horas trabalhadas"""
    user_id: int
    user_name: str
    start_date: date
    end_date: date
    generated_at: datetime
    hourly_breakdown: HourlyBreakdown
    productivity_metrics: ProductivityMetrics
    time_by_project: TimeAllocation
    time_by_task: TimeAllocation
```

---

## 🔌 API Endpoints

Crie `backend/app/api/work_hours.py`:

```python
"""
Work Hours API Endpoints
"""
from datetime import date, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.auth import get_current_user
from app.services.work_hours import WorkHoursService
from app.models import User
from app.schemas.work_hours import (
    DailySummary,
    WeeklySummary,
    MonthlySummary,
    HourlyBreakdown,
    ProductivityMetrics,
    TimeAllocation,
    WorkHoursReport
)

router = APIRouter(prefix="/work-hours", tags=["Work Hours"])


@router.get("/daily", response_model=DailySummary)
async def get_daily_summary(
    target_date: Optional[date] = Query(None, description="Data alvo (default: hoje)"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retorna resumo de horas trabalhadas em um dia específico

    - **target_date**: Data alvo (YYYY-MM-DD). Se omitido, usa hoje.

    Returns:
        - Total de horas/minutos
        - Breakdown por projeto e task
        - Distribuição hora a hora (0-23)
    """
    if not target_date:
        target_date = date.today()

    service = WorkHoursService(db)
    summary = await service.get_daily_summary(current_user.id, target_date)

    return summary


@router.get("/weekly", response_model=WeeklySummary)
async def get_weekly_summary(
    week_start: Optional[date] = Query(None, description="Início da semana"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retorna resumo semanal (7 dias)

    - **week_start**: Data de início da semana. Se omitido, usa segunda-feira desta semana.

    Returns:
        - Total semanal
        - Breakdown diário (7 dias)
        - Resumo por projeto
    """
    if not week_start:
        # Calcular segunda-feira desta semana
        today = date.today()
        week_start = today - timedelta(days=today.weekday())

    service = WorkHoursService(db)
    summary = await service.get_weekly_summary(current_user.id, week_start)

    return summary


@router.get("/monthly", response_model=MonthlySummary)
async def get_monthly_summary(
    year: Optional[int] = Query(None, description="Ano"),
    month: Optional[int] = Query(None, ge=1, le=12, description="Mês (1-12)"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retorna resumo mensal completo

    - **year**: Ano. Se omitido, usa ano atual.
    - **month**: Mês (1-12). Se omitido, usa mês atual.

    Returns:
        - Total mensal
        - Breakdown diário (todos os dias do mês)
        - Média por dia trabalhado
        - Resumo por projeto
    """
    if not year or not month:
        today = date.today()
        year = year or today.year
        month = month or today.month

    service = WorkHoursService(db)
    summary = await service.get_monthly_summary(current_user.id, year, month)

    return summary


@router.get("/hourly-breakdown", response_model=HourlyBreakdown)
async def get_hourly_breakdown(
    start_date: date = Query(..., description="Data inicial"),
    end_date: date = Query(..., description="Data final"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retorna breakdown hora a hora (0-23) para um período

    - **start_date**: Data inicial (YYYY-MM-DD)
    - **end_date**: Data final (YYYY-MM-DD)

    Returns:
        - Array com 24 elementos (uma por hora)
        - Identificação de picos (horas mais produtivas)
        - Identificação de gaps (horas sem trabalho)
    """
    service = WorkHoursService(db)
    breakdown = await service.get_hourly_breakdown(
        current_user.id, start_date, end_date
    )

    return breakdown


@router.get("/productivity-metrics", response_model=ProductivityMetrics)
async def get_productivity_metrics(
    start_date: date = Query(..., description="Data inicial"),
    end_date: date = Query(..., description="Data final"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Calcula métricas de produtividade para um período

    - **start_date**: Data inicial
    - **end_date**: Data final

    Returns:
        - Total de horas
        - Dias trabalhados
        - Média de horas por dia
        - Tasks/projetos únicos
        - Longest streak
    """
    service = WorkHoursService(db)
    metrics = await service.get_productivity_metrics(
        current_user.id, start_date, end_date
    )

    return metrics


@router.get("/time-allocation", response_model=TimeAllocation)
async def get_time_allocation(
    start_date: date = Query(..., description="Data inicial"),
    end_date: date = Query(..., description="Data final"),
    group_by: str = Query("project", regex="^(project|task)$"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retorna alocação de tempo por projeto ou task

    - **start_date**: Data inicial
    - **end_date**: Data final
    - **group_by**: "project" ou "task"

    Returns:
        - Total de horas
        - Breakdown com percentuais
        - Ordenado por tempo (maior primeiro)
    """
    service = WorkHoursService(db)
    allocation = await service.get_time_allocation(
        current_user.id, start_date, end_date, group_by
    )

    return allocation


@router.get("/report", response_model=WorkHoursReport)
async def generate_work_hours_report(
    start_date: date = Query(..., description="Data inicial"),
    end_date: date = Query(..., description="Data final"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Gera relatório completo de horas trabalhadas

    - **start_date**: Data inicial
    - **end_date**: Data final

    Returns:
        - Hourly breakdown
        - Productivity metrics
        - Time allocation por projeto
        - Time allocation por task
        - Todas as métricas consolidadas
    """
    service = WorkHoursService(db)
    report = await service.generate_work_hours_report(
        current_user.id, start_date, end_date
    )

    return report
```

Registre no `backend/app/main.py`:

```python
from app.api import work_hours

app.include_router(work_hours.router, prefix="/api")
```

---

## 📊 Frontend - Visualização

### Passo 1: Install Chart.js

```bash
cd frontend
npm install chart.js react-chartjs-2
```

### Passo 2: Hourly Breakdown Component

Crie `frontend/src/components/WorkHours/HourlyBreakdownChart.tsx`:

```typescript
import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface HourlyData {
  hour: number;
  minutes: number;
  hours: number;
  entries_count: number;
}

interface Props {
  hourlyData: HourlyData[];
  peakHours: number[];
}

export const HourlyBreakdownChart: React.FC<Props> = ({
  hourlyData,
  peakHours,
}) => {
  // Preparar dados para o gráfico
  const labels = hourlyData.map((h) => `${h.hour}h`);
  const data = hourlyData.map((h) => h.hours);

  // Cores: verde para picos, azul para normal
  const backgroundColors = hourlyData.map((h) =>
    peakHours.includes(h.hour)
      ? 'rgba(34, 197, 94, 0.8)'  // green-500
      : 'rgba(59, 130, 246, 0.6)'  // blue-500
  );

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Horas Trabalhadas',
        data,
        backgroundColor: backgroundColors,
        borderColor: backgroundColors.map((c) => c.replace('0.6', '1').replace('0.8', '1')),
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Distribuição de Horas Trabalhadas (24h)',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const hour = hourlyData[context.dataIndex];
            return [
              `Horas: ${hour.hours.toFixed(2)}h`,
              `Minutos: ${hour.minutes.toFixed(0)} min`,
              `Entradas: ${hour.entries_count}`,
            ];
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Horas',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Hora do Dia',
        },
      },
    },
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div style={{ height: '400px' }}>
        <Bar data={chartData} options={options} />
      </div>

      {/* Legenda de picos */}
      {peakHours.length > 0 && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-300">
              Horários de pico: {peakHours.map((h) => `${h}h`).join(', ')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
```

### Passo 3: Daily Summary Component

Crie `frontend/src/components/WorkHours/DailySummary.tsx`:

```typescript
import React from 'react';
import { Clock, TrendingUp, BarChart3 } from 'lucide-react';

interface DailySummaryData {
  date: string;
  total_minutes: number;
  total_hours: number;
  entries_count: number;
  projects_worked: Array<{
    project_id: number;
    project_name: string;
    hours: number;
  }>;
  tasks_worked: Array<{
    task_id: number;
    task_title: string;
    hours: number;
  }>;
}

interface Props {
  summary: DailySummaryData;
}

export const DailySummary: React.FC<Props> = ({ summary }) => {
  return (
    <div className="space-y-6">
      {/* Cards de métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          icon={<Clock className="w-6 h-6" />}
          title="Total de Horas"
          value={`${summary.total_hours.toFixed(2)}h`}
          subtitle={`${summary.total_minutes} minutos`}
          color="blue"
        />

        <MetricCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Entradas de Tempo"
          value={summary.entries_count.toString()}
          subtitle="registros"
          color="green"
        />

        <MetricCard
          icon={<BarChart3 className="w-6 h-6" />}
          title="Projetos"
          value={summary.projects_worked.length.toString()}
          subtitle="trabalhados"
          color="purple"
        />
      </div>

      {/* Breakdown por projeto */}
      {summary.projects_worked.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Tempo por Projeto
          </h3>
          <div className="space-y-3">
            {summary.projects_worked.map((proj) => (
              <div key={proj.project_id} className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  {proj.project_name}
                </span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {proj.hours.toFixed(2)}h
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Breakdown por task (top 5) */}
      {summary.tasks_worked.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Tasks Trabalhadas (Top 5)
          </h3>
          <div className="space-y-3">
            {summary.tasks_worked.slice(0, 5).map((task) => (
              <div key={task.task_id} className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300 truncate">
                  {task.task_title}
                </span>
                <span className="font-semibold text-green-600 dark:text-green-400 ml-4">
                  {task.hours.toFixed(2)}h
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Componente auxiliar para cards de métricas
interface MetricCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
  color: 'blue' | 'green' | 'purple';
}

const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  title,
  value,
  subtitle,
  color,
}) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300',
    green: 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500">{subtitle}</p>
        </div>
      </div>
    </div>
  );
};
```

### Passo 4: Work Hours Page

Crie `frontend/src/pages/WorkHoursPage.tsx`:

```typescript
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import { workHoursApi } from '../api/workHours';
import { DailySummary } from '../components/WorkHours/DailySummary';
import { HourlyBreakdownChart } from '../components/WorkHours/HourlyBreakdownChart';

export const WorkHoursPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Buscar resumo diário
  const { data: dailySummary, isLoading: loadingDaily } = useQuery({
    queryKey: ['daily-summary', selectedDate],
    queryFn: () => workHoursApi.getDailySummary(selectedDate),
  });

  // Buscar hourly breakdown (últimos 7 dias)
  const endDate = new Date(selectedDate);
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 6);

  const { data: hourlyBreakdown, isLoading: loadingHourly } = useQuery({
    queryKey: ['hourly-breakdown', startDate.toISOString().split('T')[0], selectedDate],
    queryFn: () =>
      workHoursApi.getHourlyBreakdown(
        startDate.toISOString().split('T')[0],
        selectedDate
      ),
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Horas Trabalhadas
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Acompanhe seu tempo e produtividade
        </p>
      </div>

      {/* Seletor de data */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-gray-500" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Resumo diário */}
      {loadingDaily ? (
        <div className="text-center py-8">Carregando resumo...</div>
      ) : dailySummary ? (
        <DailySummary summary={dailySummary} />
      ) : null}

      {/* Hourly breakdown */}
      <div className="mt-8">
        {loadingHourly ? (
          <div className="text-center py-8">Carregando gráfico...</div>
        ) : hourlyBreakdown ? (
          <HourlyBreakdownChart
            hourlyData={hourlyBreakdown.hourly_data}
            peakHours={hourlyBreakdown.peak_hours}
          />
        ) : null}
      </div>
    </div>
  );
};
```

### Passo 5: API Client

Crie `frontend/src/api/workHours.ts`:

```typescript
import { apiClient } from "./client";

export interface DailySummaryResponse {
  date: string;
  total_minutes: number;
  total_hours: number;
  entries_count: number;
  projects_worked: Array<{
    project_id: number;
    project_name: string;
    hours: number;
    minutes: number;
  }>;
  tasks_worked: Array<{
    task_id: number;
    task_title: string;
    hours: number;
    minutes: number;
  }>;
  hourly_breakdown: Array<{
    hour: number;
    minutes: number;
    hours: number;
    entries_count: number;
  }>;
}

export interface HourlyBreakdownResponse {
  start_date: string;
  end_date: string;
  hourly_data: Array<{
    hour: number;
    minutes: number;
    hours: number;
    entries_count: number;
  }>;
  peak_hours: number[];
  gap_hours: number[];
}

export const workHoursApi = {
  getDailySummary: async (
    targetDate?: string,
  ): Promise<DailySummaryResponse> => {
    const params = targetDate ? { target_date: targetDate } : {};
    const response = await apiClient.get("/work-hours/daily", { params });
    return response.data;
  },

  getWeeklySummary: async (weekStart?: string) => {
    const params = weekStart ? { week_start: weekStart } : {};
    const response = await apiClient.get("/work-hours/weekly", { params });
    return response.data;
  },

  getMonthlySummary: async (year?: number, month?: number) => {
    const params: any = {};
    if (year) params.year = year;
    if (month) params.month = month;
    const response = await apiClient.get("/work-hours/monthly", { params });
    return response.data;
  },

  getHourlyBreakdown: async (
    startDate: string,
    endDate: string,
  ): Promise<HourlyBreakdownResponse> => {
    const response = await apiClient.get("/work-hours/hourly-breakdown", {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data;
  },

  getProductivityMetrics: async (startDate: string, endDate: string) => {
    const response = await apiClient.get("/work-hours/productivity-metrics", {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data;
  },

  getTimeAllocation: async (
    startDate: string,
    endDate: string,
    groupBy: "project" | "task" = "project",
  ) => {
    const response = await apiClient.get("/work-hours/time-allocation", {
      params: { start_date: startDate, end_date: endDate, group_by: groupBy },
    });
    return response.data;
  },

  generateReport: async (startDate: string, endDate: string) => {
    const response = await apiClient.get("/work-hours/report", {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data;
  },
};
```

---

## 🧪 Testes

### Backend Tests

Crie `backend/tests/test_work_hours.py`:

```python
"""
Testes para Work Hours Service
"""
import pytest
from datetime import date, datetime, timedelta, time
from zoneinfo import ZoneInfo

from app.services.work_hours import WorkHoursService
from app.models import TimeEntry


@pytest.mark.asyncio
async def test_daily_summary_empty_day(db, test_user):
    """Testa resumo de dia sem nenhuma entrada"""
    service = WorkHoursService(db)

    summary = await service.get_daily_summary(
        test_user.id,
        date(2026, 5, 15)
    )

    assert summary.total_minutes == 0
    assert summary.total_hours == 0.0
    assert summary.entries_count == 0
    assert len(summary.projects_worked) == 0


@pytest.mark.asyncio
async def test_daily_summary_with_entries(
    db,
    test_user,
    test_project,
    test_task
):
    """Testa resumo de dia com múltiplas entradas"""
    tz = ZoneInfo("America/Sao_Paulo")
    target_date = date(2026, 5, 15)

    # Criar 3 time entries no mesmo dia
    entries_data = [
        {
            "started_at": datetime(2026, 5, 15, 9, 0, tzinfo=tz),
            "ended_at": datetime(2026, 5, 15, 10, 30, tzinfo=tz),  # 90 min
        },
        {
            "started_at": datetime(2026, 5, 15, 14, 0, tzinfo=tz),
            "ended_at": datetime(2026, 5, 15, 16, 0, tzinfo=tz),  # 120 min
        },
        {
            "started_at": datetime(2026, 5, 15, 20, 0, tzinfo=tz),
            "ended_at": datetime(2026, 5, 15, 21, 15, tzinfo=tz),  # 75 min
        },
    ]

    for entry_data in entries_data:
        duration = (
            entry_data["ended_at"] - entry_data["started_at"]
        ).total_seconds() / 60

        entry = TimeEntry(
            user_id=test_user.id,
            task_id=test_task.id,
            started_at=entry_data["started_at"],
            ended_at=entry_data["ended_at"],
            duration_minutes=int(duration)
        )
        db.add(entry)

    await db.commit()

    # Buscar resumo
    service = WorkHoursService(db)
    summary = await service.get_daily_summary(test_user.id, target_date)

    # Assertions
    assert summary.total_minutes == 285  # 90 + 120 + 75
    assert summary.total_hours == 4.75
    assert summary.entries_count == 3
    assert len(summary.projects_worked) == 1
    assert len(summary.hourly_breakdown) == 24


@pytest.mark.asyncio
async def test_hourly_breakdown_calculation(
    db,
    test_user,
    test_task
):
    """Testa cálculo correto do breakdown hora a hora"""
    tz = ZoneInfo("America/Sao_Paulo")

    # Criar entry que cruza múltiplas horas (13:30 - 15:30 = 2h)
    entry = TimeEntry(
        user_id=test_user.id,
        task_id=test_task.id,
        started_at=datetime(2026, 5, 15, 13, 30, tzinfo=tz),
        ended_at=datetime(2026, 5, 15, 15, 30, tzinfo=tz),
        duration_minutes=120
    )
    db.add(entry)
    await db.commit()

    # Buscar breakdown
    service = WorkHoursService(db)
    breakdown = await service.get_hourly_breakdown(
        test_user.id,
        date(2026, 5, 15),
        date(2026, 5, 15)
    )

    hourly_data = breakdown.hourly_data

    # Hora 13: 30 minutos (13:30 - 14:00)
    assert hourly_data[13]["minutes"] == 30
    assert hourly_data[13]["hours"] == 0.5

    # Hora 14: 60 minutos completos (14:00 - 15:00)
    assert hourly_data[14]["minutes"] == 60
    assert hourly_data[14]["hours"] == 1.0

    # Hora 15: 30 minutos (15:00 - 15:30)
    assert hourly_data[15]["minutes"] == 30
    assert hourly_data[15]["hours"] == 0.5

    # Outras horas devem estar zeradas
    assert hourly_data[0]["minutes"] == 0
    assert hourly_data[23]["minutes"] == 0


@pytest.mark.asyncio
async def test_weekly_summary(db, test_user, test_task):
    """Testa resumo semanal com entradas em dias diferentes"""
    tz = ZoneInfo("America/Sao_Paulo")
    week_start = date(2026, 5, 11)  # Segunda-feira

    # Criar entradas em 3 dias diferentes da semana
    for day_offset in [0, 2, 4]:  # Segunda, Quarta, Sexta
        current_date = week_start + timedelta(days=day_offset)
        entry = TimeEntry(
            user_id=test_user.id,
            task_id=test_task.id,
            started_at=datetime.combine(current_date, time(9, 0), tzinfo=tz),
            ended_at=datetime.combine(current_date, time(11, 0), tzinfo=tz),
            duration_minutes=120
        )
        db.add(entry)

    await db.commit()

    # Buscar resumo semanal
    service = WorkHoursService(db)
    summary = await service.get_weekly_summary(test_user.id, week_start)

    # Assertions
    assert summary.total_minutes == 360  # 3 * 120
    assert summary.total_hours == 6.0
    assert len(summary.daily_summaries) == 7

    # Verificar que 3 dias têm dados e 4 estão vazios
    days_with_work = sum(1 for d in summary.daily_summaries if d.total_minutes > 0)
    assert days_with_work == 3


@pytest.mark.asyncio
async def test_productivity_metrics(db, test_user, test_task, another_task):
    """Testa cálculo de métricas de produtividade"""
    tz = ZoneInfo("America/Sao_Paulo")

    # Criar entradas em 5 dias diferentes, 2 tasks
    for day in range(5):
        current_date = date(2026, 5, 10) + timedelta(days=day)

        # Entry para test_task
        entry1 = TimeEntry(
            user_id=test_user.id,
            task_id=test_task.id,
            started_at=datetime.combine(current_date, time(9, 0), tzinfo=tz),
            ended_at=datetime.combine(current_date, time(10, 0), tzinfo=tz),
            duration_minutes=60
        )
        db.add(entry1)

        # Entry para another_task (apenas nos primeiros 3 dias)
        if day < 3:
            entry2 = TimeEntry(
                user_id=test_user.id,
                task_id=another_task.id,
                started_at=datetime.combine(current_date, time(14, 0), tzinfo=tz),
                ended_at=datetime.combine(current_date, time(15, 0), tzinfo=tz),
                duration_minutes=60
            )
            db.add(entry2)

    await db.commit()

    # Buscar métricas
    service = WorkHoursService(db)
    metrics = await service.get_productivity_metrics(
        test_user.id,
        date(2026, 5, 10),
        date(2026, 5, 14)
    )

    # Assertions
    assert metrics.total_hours == 8.0  # 5*60 + 3*60 = 480 min = 8h
    assert metrics.working_days == 5
    assert metrics.avg_hours_per_day == 1.6  # 8 / 5
    assert metrics.unique_tasks_worked == 2


@pytest.mark.asyncio
async def test_time_allocation_by_project(
    db,
    test_user,
    test_project,
    another_project,
    test_task,
    another_task
):
    """Testa alocação de tempo por projeto"""
    tz = ZoneInfo("America/Sao_Paulo")
    target_date = date(2026, 5, 15)

    # test_task pertence a test_project
    # another_task pertence a another_project

    # 3 horas no test_project
    entry1 = TimeEntry(
        user_id=test_user.id,
        task_id=test_task.id,
        started_at=datetime.combine(target_date, time(9, 0), tzinfo=tz),
        ended_at=datetime.combine(target_date, time(12, 0), tzinfo=tz),
        duration_minutes=180
    )
    db.add(entry1)

    # 1 hora no another_project
    entry2 = TimeEntry(
        user_id=test_user.id,
        task_id=another_task.id,
        started_at=datetime.combine(target_date, time(14, 0), tzinfo=tz),
        ended_at=datetime.combine(target_date, time(15, 0), tzinfo=tz),
        duration_minutes=60
    )
    db.add(entry2)

    await db.commit()

    # Buscar alocação por projeto
    service = WorkHoursService(db)
    allocation = await service.get_time_allocation(
        test_user.id,
        target_date,
        target_date,
        group_by="project"
    )

    # Assertions
    assert allocation.total_hours == 4.0
    assert len(allocation.breakdown) == 2

    # Primeiro projeto (maior tempo)
    first_project = allocation.breakdown[0]
    assert first_project["hours"] == 3.0
    assert first_project["percentage"] == 75.0

    # Segundo projeto
    second_project = allocation.breakdown[1]
    assert second_project["hours"] == 1.0
    assert second_project["percentage"] == 25.0
```

---

## 🔧 Troubleshooting

### Problema 1: Timezone Incorreto

**Sintoma:**

```
Horas aparecem com horários errados
```

**Solução:**

```python
# Sempre usar ZoneInfo para converter timestamps
from zoneinfo import ZoneInfo

TZ = ZoneInfo("America/Sao_Paulo")

# Converter datetime para timezone local
local_time = utc_datetime.astimezone(TZ)
```

### Problema 2: Hourly Breakdown com Gaps

**Sintoma:**

```
Algumas horas não aparecem no breakdown
```

**Solução:**

```python
# Sempre inicializar array com 24 horas
hourly_data = [
    {"hour": h, "minutes": 0, "hours": 0.0, "entries_count": 0}
    for h in range(24)
]

# Depois preencher com dados reais
```

### Problema 3: Performance em Queries Grandes

**Sintoma:**

```
Relatórios mensais demoram muito
```

**Solução:**

```sql
-- Adicionar índices compostos
CREATE INDEX idx_time_entries_user_date
ON time_entries(user_id, started_at);

CREATE INDEX idx_time_entries_task_date
ON time_entries(task_id, started_at);
```

### Problema 4: Chart.js Não Renderiza

**Sintoma:**

```
Gráfico não aparece no frontend
```

**Solução:**

```bash
# Verificar instalação correta
npm list chart.js react-chartjs-2

# Reinstalar se necessário
npm install chart.js react-chartjs-2 --force
```

---

## ✅ Checklist

### Backend

- [ ] `WorkHoursService` implementado com métodos:
  - [ ] `get_daily_summary()`
  - [ ] `get_weekly_summary()`
  - [ ] `get_monthly_summary()`
  - [ ] `get_hourly_breakdown()`
  - [ ] `get_productivity_metrics()`
  - [ ] `get_time_allocation()`
  - [ ] `generate_work_hours_report()`

- [ ] Schemas criados em `schemas/work_hours.py`:
  - [ ] `DailySummary`
  - [ ] `WeeklySummary`
  - [ ] `MonthlySummary`
  - [ ] `HourlyBreakdown`
  - [ ] `ProductivityMetrics`
  - [ ] `TimeAllocation`
  - [ ] `WorkHoursReport`

- [ ] API endpoints em `api/work_hours.py`:
  - [ ] `GET /work-hours/daily`
  - [ ] `GET /work-hours/weekly`
  - [ ] `GET /work-hours/monthly`
  - [ ] `GET /work-hours/hourly-breakdown`
  - [ ] `GET /work-hours/productivity-metrics`
  - [ ] `GET /work-hours/time-allocation`
  - [ ] `GET /work-hours/report`

- [ ] Testes cobrindo:
  - [ ] Cálculo de daily summary
  - [ ] Hourly breakdown (0-23)
  - [ ] Weekly e monthly summaries
  - [ ] Productivity metrics
  - [ ] Time allocation

### Frontend

- [ ] Chart.js instalado e configurado
- [ ] Componentes criados:
  - [ ] `HourlyBreakdownChart.tsx`
  - [ ] `DailySummary.tsx`
  - [ ] `WorkHoursPage.tsx`

- [ ] API client (`api/workHours.ts`)
- [ ] Integração com React Query
- [ ] Seletor de data funcional
- [ ] Gráfico interativo renderizando

### Database

- [ ] Índices otimizados:
  - [ ] `idx_time_entries_user_date`
  - [ ] `idx_time_entries_task_date`

### Validação

- [ ] Resumo diário calculado corretamente
- [ ] Breakdown 24h sem gaps
- [ ] Timezone América/São Paulo funcionando
- [ ] Picos identificados corretamente
- [ ] Relatórios exportáveis (CSV/PDF - próximo guia)

---

## 🚀 Próximos Passos

1. **Guia 09: WebSocket Real-Time**
   - Implementar WebSocket para atualizações em tempo real
   - Timer updates ao vivo
   - Notifications

2. **Guia 10: Notifications System**
   - Email notifications
   - In-app notifications
   - Push notifications (PWA)

3. **Export para PDF/Excel**
   - Relatórios profissionais em PDF
   - Exportação Excel
   - Templates customizáveis

4. **Comparação de Períodos**
   - Semana atual vs. semana passada
   - Mês atual vs. mês anterior
   - Gráficos de tendência

---

## 📚 Referências Adicionais

**Documentação:**

- [PostgreSQL Date/Time](https://www.postgresql.org/docs/current/functions-datetime.html)
- [Python datetime](https://docs.python.org/3/library/datetime.html)
- [Chart.js](https://www.chartjs.org/)

**Tutoriais:**

- [Time Zone Handling in Python](https://realpython.com/python-time-zone/)
- [SQL Aggregation Queries](https://mode.com/sql-tutorial/sql-aggregate-functions/)
- [React Chart.js](https://react-chartjs-2.js.org/)

---

**Tempo Estimado:** 8-12 horas (Backend + Frontend + Testes)
**Dificuldade:** ⭐⭐⭐ Intermediária
**Pré-requisitos:** Guias 02 (Database), 06 (Tasks), 07 (Timer)
