# Guia 14: Features Avançadas

## 📋 Índice

1. [Visão Geral](#visao-geral)
2. [Export/Import](#exportimport)
3. [Notifications System](#notifications-system)
4. [PWA - Progressive Web App](#pwa-progressive-web-app)
5. [i18n - Internacionalização](#i18n-internacionalizacao)
6. [Search & Filters](#search-filters)
7. [Keyboard Shortcuts](#keyboard-shortcuts)
8. [Checklist](#checklist)

---

## 📊 Visão Geral

Features que elevam o sistema a nível enterprise:

```
✅ Export/Import       (CSV, JSON, Excel, PDF)
✅ Notifications       (Email, In-app, Push)
✅ PWA Support         (Offline, Install, Cache)
✅ i18n                (PT-BR, EN-US)
✅ Advanced Search     (Full-text, Filters)
✅ Keyboard Shortcuts  (Productivity boost)
```

---

## 📤 Export/Import

### Backend - Export Service

Crie `backend/app/services/export.py`:

```python
"""
Export Service - Geração de relatórios em múltiplos formatos
"""
import csv
import json
from io import StringIO, BytesIO
from datetime import date
from typing import List, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models import Task, Project, TimeEntry


class ExportService:
    """Service para exportação de dados"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def export_tasks_csv(self, user_id: int, project_id: Optional[int] = None) -> str:
        """Exporta tasks para CSV"""
        # Buscar tasks
        query = select(Task).where(Task.owner_id == user_id)
        if project_id:
            query = query.where(Task.project_id == project_id)

        result = await self.db.execute(query)
        tasks = result.scalars().all()

        # Gerar CSV
        output = StringIO()
        writer = csv.writer(output)

        # Header
        writer.writerow([
            'ID', 'Title', 'Description', 'Status', 'Priority',
            'Due Date', 'Created At', 'Updated At'
        ])

        # Rows
        for task in tasks:
            writer.writerow([
                task.id,
                task.title,
                task.description or '',
                task.status.value,
                task.priority.value,
                task.due_date.isoformat() if task.due_date else '',
                task.created_at.isoformat(),
                task.updated_at.isoformat()
            ])

        return output.getvalue()

    async def export_tasks_json(self, user_id: int, project_id: Optional[int] = None) -> Dict:
        """Exporta tasks para JSON"""
        query = select(Task).where(Task.owner_id == user_id)
        if project_id:
            query = query.where(Task.project_id == project_id)

        result = await self.db.execute(query)
        tasks = result.scalars().all()

        return {
            "version": "1.0",
            "exported_at": date.today().isoformat(),
            "tasks": [
                {
                    "id": task.id,
                    "title": task.title,
                    "description": task.description,
                    "status": task.status.value,
                    "priority": task.priority.value,
                    "due_date": task.due_date.isoformat() if task.due_date else None,
                    "created_at": task.created_at.isoformat(),
                }
                for task in tasks
            ]
        }
```

### API Endpoints

```python
from fastapi import APIRouter
from fastapi.responses import StreamingResponse

@router.get("/export/tasks/csv")
async def export_tasks_csv(
    project_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Exporta tasks para CSV"""
    service = ExportService(db)
    csv_data = await service.export_tasks_csv(current_user.id, project_id)

    return StreamingResponse(
        iter([csv_data]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=tasks.csv"}
    )
```

---

## 🔔 Notifications System

### Backend - Notification Model

```python
class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    type = Column(String(50), nullable=False)  # task_due, timer_stopped, etc
    title = Column(String(200), nullable=False)
    message = Column(Text)
    read = Column(Boolean, default=False)
    action_url = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")
```

### Frontend - Notifications Bell

```typescript
export const NotificationsBell: React.FC = () => {
  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.getAll,
    refetchInterval: 30000, // Refetch every 30s
  });

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  return (
    <button className="relative p-2">
      <Bell className="w-6 h-6" />
      {unreadCount > 0 && (
        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
          {unreadCount}
        </span>
      )}
    </button>
  );
};
```

---

## 📱 PWA - Progressive Web App

### Service Worker

Crie `frontend/public/sw.js`:

```javascript
const CACHE_NAME = "task-hub-v1";
const urlsToCache = ["/", "/index.html", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache)),
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    }),
  );
});
```

### Manifest

Crie `frontend/public/manifest.json`:

```json
{
  "name": "Task History Hub",
  "short_name": "TaskHub",
  "description": "Professional task and time tracking system",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Register Service Worker

No `index.html`:

```html
<script>
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js");
    });
  }
</script>
```

---

## 🌍 i18n - Internacionalização

```bash
npm install i18next react-i18next
```

### Setup

Crie `frontend/src/i18n/index.ts`:

```typescript
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: {
        welcome: "Welcome",
        tasks: "Tasks",
        projects: "Projects",
        create: "Create",
        edit: "Edit",
        delete: "Delete",
        save: "Save",
        cancel: "Cancel",
      },
    },
    pt: {
      translation: {
        welcome: "Bem-vindo",
        tasks: "Tarefas",
        projects: "Projetos",
        create: "Criar",
        edit: "Editar",
        delete: "Excluir",
        save: "Salvar",
        cancel: "Cancelar",
      },
    },
  },
  lng: "pt",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
```

### Usage

```typescript
import { useTranslation } from 'react-i18next';

export const MyComponent = () => {
  const { t, i18n } = useTranslation();

  return (
    <div>
      <h1>{t('welcome')}</h1>
      <button onClick={() => i18n.changeLanguage('en')}>EN</button>
      <button onClick={() => i18n.changeLanguage('pt')}>PT</button>
    </div>
  );
};
```

---

## 🔍 Search & Filters

### Advanced Search Hook

```typescript
export const useAdvancedSearch = () => {
  const [filters, setFilters] = useState({
    query: "",
    status: [],
    priority: [],
    projectId: null,
    dateRange: null,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["tasks", "search", filters],
    queryFn: () => tasksApi.search(filters),
    enabled: filters.query.length >= 3,
  });

  return {
    filters,
    setFilters,
    results: data,
    isLoading,
  };
};
```

---

## ⌨️ Keyboard Shortcuts

```bash
npm install react-hotkeys-hook
```

### Implementation

```typescript
import { useHotkeys } from "react-hotkeys-hook";

export const useKeyboardShortcuts = () => {
  const navigate = useNavigate();

  // Ctrl+K: Global search
  useHotkeys("ctrl+k", (e) => {
    e.preventDefault();
    // Open search modal
  });

  // Ctrl+N: New task
  useHotkeys("ctrl+n", (e) => {
    e.preventDefault();
    navigate("/tasks/new");
  });

  // Ctrl+P: New project
  useHotkeys("ctrl+p", (e) => {
    e.preventDefault();
    navigate("/projects/new");
  });

  // /: Focus search
  useHotkeys("/", (e) => {
    e.preventDefault();
    document.getElementById("search-input")?.focus();
  });
};
```

### Shortcuts Help Modal

```typescript
export const ShortcutsModal: React.FC = () => {
  const shortcuts = [
    { key: 'Ctrl+K', action: 'Global search' },
    { key: 'Ctrl+N', action: 'New task' },
    { key: 'Ctrl+P', action: 'New project' },
    { key: '/', action: 'Focus search' },
    { key: 'Esc', action: 'Close modal' },
  ];

  return (
    <Modal>
      <h2>Keyboard Shortcuts</h2>
      <div>
        {shortcuts.map((s) => (
          <div key={s.key}>
            <kbd>{s.key}</kbd> - {s.action}
          </div>
        ))}
      </div>
    </Modal>
  );
};
```

---

## ✅ Checklist

### Export/Import

- [ ] CSV export
- [ ] JSON export
- [ ] Excel export (opcional)
- [ ] PDF reports (opcional)
- [ ] Import validation

### Notifications

- [ ] Database model
- [ ] API endpoints
- [ ] Frontend bell component
- [ ] Mark as read
- [ ] Email notifications (opcional)

### PWA

- [ ] Service worker
- [ ] Manifest.json
- [ ] Icons (192px, 512px)
- [ ] Offline support
- [ ] Install prompt

### i18n

- [ ] Setup i18next
- [ ] PT-BR translations
- [ ] EN-US translations
- [ ] Language switcher

### Search & Filters

- [ ] Full-text search backend
- [ ] Advanced filters UI
- [ ] Search highlighting
- [ ] Save searches (opcional)

### Keyboard Shortcuts

- [ ] react-hotkeys-hook setup
- [ ] Common shortcuts
- [ ] Help modal
- [ ] Disable in forms

---

**Tempo Estimado:** 10-12 horas  
**Dificuldade:** ⭐⭐⭐ Intermediária  
**Pré-requisitos:** Todos guias anteriores
