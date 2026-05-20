# Guia 13: State Management Patterns

## 📋 Índice

1. [Visão Geral](#visao-geral)
2. [ANTES DE COMEÇAR](#antes-de-comecar)
3. [Zustand Stores](#zustand-stores)
4. [React Query Patterns](#react-query-patterns)
5. [Optimistic Updates](#optimistic-updates)
6. [State Persistence](#state-persistence)
7. [Dev Tools](#dev-tools)
8. [Checklist](#checklist)

---

## 📊 Visão Geral

### Arquitetura de State Management:

```
┌─────────────────────────────────────────┐
│  STATE MANAGEMENT ARCHITECTURE          │
├─────────────────────────────────────────┤
│                                         │
│  1. Zustand (Client State)             │
│     ├── authStore (user, token)        │
│     ├── uiStore (theme, sidebar)       │
│     └── timerStore (active timer)      │
│                                         │
│  2. React Query (Server State)         │
│     ├── Queries (GET requests)         │
│     ├── Mutations (POST/PUT/DELETE)    │
│     ├── Cache invalidation             │
│     └── Optimistic updates             │
│                                         │
│  3. URL State (React Router)           │
│     ├── Query params (filters, page)   │
│     └── Path params (IDs)              │
│                                         │
└─────────────────────────────────────────┘
```

---

## 📚 ANTES DE COMEÇAR

**Documentação:**

- 📖 [Zustand Docs](https://zustand-demo.pmnd.rs/)
- 📖 [React Query Docs](https://tanstack.com/query/latest)
- 📖 [State Management Guide](https://kentcdodds.com/blog/application-state-management-with-react)

**Vídeos:**

- 🎥 [Zustand Tutorial - 20min](https://www.youtube.com/watch?v=example)
- 🎥 [React Query Deep Dive - 30min](https://www.youtube.com/watch?v=example)

---

## 🏪 Zustand Stores

### Auth Store (já existe)

Expandir `frontend/src/stores/authStore.ts`:

```typescript
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: number;
  email: string;
  full_name: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;

  // Actions
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
    }),
    {
      name: "auth-storage",
    },
  ),
);
```

### UI Store

Crie `frontend/src/stores/uiStore.ts`:

```typescript
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
  theme: "light" | "dark";
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;

  // Actions
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: "light",
      sidebarOpen: true,
      sidebarCollapsed: false,

      setTheme: (theme) => {
        set({ theme });
        // Update document class
        document.documentElement.classList.toggle("dark", theme === "dark");
      },

      toggleTheme: () =>
        set((state) => {
          const newTheme = state.theme === "light" ? "dark" : "light";
          document.documentElement.classList.toggle(
            "dark",
            newTheme === "dark",
          );
          return { theme: newTheme };
        }),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    }),
    {
      name: "ui-storage",
    },
  ),
);

// Initialize theme on app load
const theme = useUIStore.getState().theme;
document.documentElement.classList.toggle("dark", theme === "dark");
```

### Timer Store (Ephemeral State)

Crie `frontend/src/stores/timerStore.ts`:

```typescript
import { create } from "zustand";

interface TimerState {
  isRunning: boolean;
  taskId: number | null;
  startedAt: Date | null;
  elapsed: number; // seconds

  // Actions
  startTimer: (taskId: number, startedAt: Date) => void;
  stopTimer: () => void;
  updateElapsed: (elapsed: number) => void;
  reset: () => void;
}

export const useTimerStore = create<TimerState>((set) => ({
  isRunning: false,
  taskId: null,
  startedAt: null,
  elapsed: 0,

  startTimer: (taskId, startedAt) =>
    set({
      isRunning: true,
      taskId,
      startedAt,
      elapsed: 0,
    }),

  stopTimer: () =>
    set({
      isRunning: false,
    }),

  updateElapsed: (elapsed) => set({ elapsed }),

  reset: () =>
    set({
      isRunning: false,
      taskId: null,
      startedAt: null,
      elapsed: 0,
    }),
}));
```

---

## 🔄 React Query Patterns

### Custom Hooks

Crie `frontend/src/hooks/useProjects.ts`:

```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "../api/projects";
import toast from "react-hot-toast";

export const useProjects = (filters?: any) => {
  return useQuery({
    queryKey: ["projects", filters],
    queryFn: () => projectsApi.getAll(filters),
  });
};

export const useProject = (id: number) => {
  return useQuery({
    queryKey: ["project", id],
    queryFn: () => projectsApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project created!");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || "Failed to create project");
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      projectsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", variables.id] });
      toast.success("Project updated!");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || "Failed to update project");
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project deleted!");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || "Failed to delete project");
    },
  });
};
```

Crie `frontend/src/hooks/useTasks.ts`:

```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "../api/tasks";
import toast from "react-hot-toast";

export const useTasks = (filters?: any) => {
  return useQuery({
    queryKey: ["tasks", filters],
    queryFn: () => tasksApi.getAll(filters),
  });
};

export const useTask = (id: number) => {
  return useQuery({
    queryKey: ["task", id],
    queryFn: () => tasksApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task created!");
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      tasksApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["task", variables.id] });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tasksApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted!");
    },
  });
};
```

---

## ⚡ Optimistic Updates

### Example: Task Status Update

```typescript
export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      tasksApi.update(id, { status }),

    // Optimistic update
    onMutate: async ({ id, status }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["tasks"] });

      // Snapshot previous value
      const previousTasks = queryClient.getQueryData(["tasks"]);

      // Optimistically update to new value
      queryClient.setQueryData(["tasks"], (old: any) => {
        if (!old) return old;

        return {
          ...old,
          items: old.items.map((task: any) =>
            task.id === id ? { ...task, status } : task,
          ),
        };
      });

      // Return context with snapshot
      return { previousTasks };
    },

    // If mutation fails, rollback
    onError: (err, variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(["tasks"], context.previousTasks);
      }
      toast.error("Failed to update task status");
    },

    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};
```

---

## 💾 State Persistence

### Local Storage Sync

```typescript
// Sync Zustand with localStorage
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface AppState {
  lastVisitedProject: number | null;
  recentTasks: number[];

  setLastVisitedProject: (id: number) => void;
  addRecentTask: (id: number) => void;
}

export const useAppState = create<AppState>()(
  persist(
    (set) => ({
      lastVisitedProject: null,
      recentTasks: [],

      setLastVisitedProject: (id) => set({ lastVisitedProject: id }),

      addRecentTask: (id) =>
        set((state) => ({
          recentTasks: [id, ...state.recentTasks.filter((t) => t !== id)].slice(
            0,
            10,
          ),
        })),
    }),
    {
      name: "app-state",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
```

---

## 🛠️ Dev Tools

### Zustand DevTools

```typescript
import { devtools } from "zustand/middleware";

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        // ... state
      }),
      { name: "auth-storage" },
    ),
    { name: "AuthStore" },
  ),
);
```

### React Query DevTools

No `App.tsx`:

```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

function App() {
  return (
    <>
      {/* App content */}
      <ReactQueryDevtools initialIsOpen={false} />
    </>
  );
}
```

---

## ✅ Checklist

### Zustand Stores

- [ ] authStore (user, token, login, logout)
- [ ] uiStore (theme, sidebar)
- [ ] timerStore (active timer state)
- [ ] appState (preferences, recent items)

### React Query Hooks

- [ ] useProjects + mutations
- [ ] useTasks + mutations
- [ ] useTimer + mutations
- [ ] useWorkHours queries

### Advanced Patterns

- [ ] Optimistic updates implementado
- [ ] Cache invalidation estratégica
- [ ] Error handling consistente
- [ ] Loading states

### Persistence

- [ ] localStorage para Zustand
- [ ] Cache persistence React Query
- [ ] Session storage quando apropriado

### Dev Tools

- [ ] Zustand devtools ativado
- [ ] React Query devtools configurado
- [ ] Redux DevTools (se usar)

---

**Tempo Estimado:** 6-8 horas  
**Dificuldade:** ⭐⭐⭐⭐ Avançada  
**Pré-requisitos:** Guias 11 (Frontend Setup), 12 (Components)
