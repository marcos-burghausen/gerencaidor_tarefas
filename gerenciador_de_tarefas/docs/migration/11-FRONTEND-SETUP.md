# Guia 11: Frontend Setup - React + Vite + TypeScript (SUPER DETALHADO)

## 🎯 O que você vai fazer neste guia

1. Inicializar projeto Vite com React + TypeScript
2. Configurar Tailwind CSS
3. Configurar React Router
4. Configurar React Query (TanStack Query)
5. Configurar Zustand (state management)
6. Estruturar projeto frontend
7. Configurar Axios e interceptors
8. Criar providers e contextos

**Tempo estimado:** 4-5 horas
**Dificuldade:** Média

---

## 📚 ANTES DE COMEÇAR - Estude Isto

### React 18+ (1 hora) ⭐⭐⭐

- [React Docs (New)](https://react.dev/)
- [Hooks](https://react.dev/reference/react)
- [TypeScript with React](https://react.dev/learn/typescript)

### Vite (30 min) ⭐⭐

- [Vite Guide](https://vitejs.dev/guide/)
- [Why Vite](https://vitejs.dev/guide/why.html)

### TanStack Query (45 min) ⭐⭐⭐

- [TanStack Query Docs](https://tanstack.com/query/latest)
- [React Query Tutorial](https://tanstack.com/query/latest/docs/react/overview)

### Zustand (30 min) ⭐⭐

- [Zustand](https://github.com/pmndrs/zustand)
- [Zustand vs Redux](https://blog.logrocket.com/zustand-vs-redux/)

**📹 Vídeos Recomendados:**

- [React + TypeScript + Vite](https://www.youtube.com/watch?v=cchqeWY0Nak) (45 min)
- [React Query Essentials](https://www.youtube.com/watch?v=8K1N3fE-cDs) (40 min)
- [Zustand Tutorial](https://www.youtube.com/watch?v=sqTPGMipjHk) (25 min)

---

## 🚀 Etapa 1: Criar Projeto Vite

```bash
cd /pioneira/docker/My/vikunja-v2

# Criar projeto frontend
npm create vite@latest frontend -- --template react-ts

cd frontend

# Instalar dependências
npm install

# Testar
npm run dev
# Deve abrir em http://localhost:5173
```

---

## 📦 Etapa 2: Instalar Dependências

```bash
# UI e Estilo
npm install tailwindcss postcss autoprefixer
npm install clsx tailwind-merge
npm install lucide-react  # Ícones

# Roteamento
npm install react-router-dom
npm install @types/react-router-dom -D

# Data Fetching
npm install @tanstack/react-query
npm install @tanstack/react-query-devtools -D
npm install axios

# State Management
npm install zustand
npm install immer  # Para state mutations mais fáceis

# Forms
npm install react-hook-form
npm install @hookform/resolvers
npm install zod  # Validação

# Utils
npm install date-fns  # Date manipulation
npm install react-hot-toast  # Notifications

# Dev Dependencies
npm install -D @types/node

# Verificar package.json
cat package.json
```

---

## 🎨 Etapa 3: Configurar Tailwind CSS

### 3.1 Inicializar Tailwind

```bash
npx tailwindcss init -p
```

### 3.2 Atualizar tailwind.config.js

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dark theme colors
        background: {
          primary: "#1a1a1a",
          secondary: "#2a2a2a",
          tertiary: "#3a3a3a",
        },
        text: {
          primary: "#ffffff",
          secondary: "#b4b4b4",
          muted: "#6b6b6b",
        },
        border: {
          primary: "#3a3a3a",
          secondary: "#4a4a4a",
        },
        // Brand colors
        primary: {
          DEFAULT: "#3b82f6",
          hover: "#2563eb",
        },
        secondary: {
          DEFAULT: "#8b5cf6",
          hover: "#7c3aed",
        },
        success: "#10b981",
        warning: "#f59e0b",
        danger: "#ef4444",
        // Status colors
        status: {
          todo: "#3b82f6",
          progress: "#f59e0b",
          done: "#10b981",
        },
        // Priority colors
        priority: {
          low: "#6b7280",
          medium: "#f59e0b",
          high: "#f97316",
          critical: "#ef4444",
        },
      },
      animation: {
        "spin-slow": "spin 3s linear infinite",
      },
    },
  },
  plugins: [],
};
```

### 3.3 Atualizar src/index.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * {
    @apply border-border-primary;
  }

  body {
    @apply bg-background-primary text-text-primary;
  }
}

@layer components {
  /* Button styles */
  .btn {
    @apply px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed;
  }

  .btn-primary {
    @apply bg-primary hover:bg-primary-hover text-white;
  }

  .btn-secondary {
    @apply bg-secondary hover:bg-secondary-hover text-white;
  }

  .btn-danger {
    @apply bg-danger hover:bg-red-600 text-white;
  }

  .btn-ghost {
    @apply bg-transparent hover:bg-background-secondary text-text-primary;
  }

  /* Input styles */
  .input {
    @apply w-full px-4 py-2 bg-background-secondary border border-border-primary rounded-lg 
           text-text-primary placeholder-text-muted
           focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent;
  }

  /* Card styles */
  .card {
    @apply bg-background-secondary border border-border-primary rounded-lg shadow-md;
  }

  /* Badge styles */
  .badge {
    @apply px-2 py-1 text-xs font-semibold rounded-full;
  }
}

@layer utilities {
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }

  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
}
```

---

## 📁 Etapa 4: Estrutura de Diretórios

```bash
cd src

# Criar estrutura
mkdir -p {components/{common,layout,features},pages,services,hooks,store,types,utils,config}

# Estrutura final:
# src/
# ├── components/
# │   ├── common/          # Botões, inputs, cards...
# │   ├── layout/          # Sidebar, header, footer...
# │   └── features/        # Task cards, timer widget...
# ├── pages/               # Login, Dashboard, Tasks...
# ├── services/            # API calls (axios)
# ├── hooks/               # Custom React hooks
# ├── store/               # Zustand stores
# ├── types/               # TypeScript types
# ├── utils/               # Helper functions
# ├── config/              # App configuration
# ├── App.tsx
# ├── main.tsx
# └── index.css
```

---

## ⚙️ Etapa 5: Configuração Base

### 5.1 Criar src/config/constants.ts

```typescript
/**
 * Application constants and configuration
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
export const API_VERSION = "/api/v1";
export const API_URL = `${API_BASE_URL}${API_VERSION}`;

export const APP_NAME = "Task History Hub";
export const APP_VERSION = "2.0.0";

// Local storage keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
  USER: "user",
  THEME: "theme",
} as const;

// Query keys for React Query
export const QUERY_KEYS = {
  ME: ["me"],
  PROJECTS: ["projects"],
  PROJECT: (id: number) => ["project", id],
  TASKS: ["tasks"],
  TASK: (id: number) => ["task", id],
  TIMER_ACTIVE: ["timer", "active"],
  TIME_ENTRIES: ["time-entries"],
  WORK_HOURS: (date: string) => ["work-hours", date],
} as const;

// Date formats
export const DATE_FORMATS = {
  DISPLAY: "dd/MM/yyyy",
  API: "yyyy-MM-dd",
  DATETIME: "dd/MM/yyyy HH:mm",
  TIME: "HH:mm",
} as const;

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Timer
export const TIMER_UPDATE_INTERVAL = 1000; // 1 second
```

### 5.2 Criar .env

```bash
# Frontend .env
VITE_API_BASE_URL=http://localhost:8000
```

### 5.3 Criar src/types/index.ts

```typescript
/**
 * TypeScript type definitions
 */

// ============================================================================
// USER TYPES
// ============================================================================

export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string | null;
  is_active: boolean;
  email_verified: boolean;
  created_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  full_name?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

// ============================================================================
// PROJECT TYPES
// ============================================================================

export interface Project {
  id: number;
  name: string;
  description: string | null;
  color: string;
  icon: string | null;
  is_favorite: boolean;
  archived: boolean;
  owner_id: number;
  created_at: string;
  updated_at: string;
  task_count?: number;
  member_count?: number;
  total_time_minutes?: number;
}

export interface ProjectCreate {
  name: string;
  description?: string;
  color: string;
  icon?: string;
  is_favorite?: boolean;
}

// ============================================================================
// TASK TYPES
// ============================================================================

export enum TaskStatus {
  TODO = "todo",
  IN_PROGRESS = "in_progress",
  DONE = "done",
  CANCELLED = "cancelled",
}

export enum TaskPriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  project_id: number;
  assigned_to: number | null;
  created_by: number;
  due_date: string | null;
  tags: string[];
  estimated_minutes: number | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  total_time_minutes?: number;
  progress_percentage?: number;
  project_name?: string;
  project_color?: string;
}

export interface TaskCreate {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  project_id: number;
  assigned_to?: number;
  due_date?: string;
  tags?: string[];
  estimated_minutes?: number;
}

// ============================================================================
// TIME ENTRY TYPES
// ============================================================================

export interface TimeEntry {
  id: number;
  task_id: number;
  user_id: number;
  start_time: string;
  end_time: string | null;
  duration_minutes: number | null;
  description: string | null;
  is_running: boolean;
  created_at: string;
  updated_at: string;
  task_title?: string;
  project_name?: string;
  project_color?: string;
}

export interface ActiveTimer {
  entry: TimeEntry;
  elapsed_minutes: number;
  elapsed_seconds: number;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message?: string;
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ErrorResponse {
  success: false;
  message: string;
  error_code?: string;
  details?: Record<string, any>;
}
```

---

## 🔌 Etapa 6: Configurar Axios

### 6.1 Criar src/services/api.ts

```typescript
/**
 * Axios instance with interceptors
 */
import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { API_URL, STORAGE_KEYS } from "@/config/constants";
import { AuthTokens, ErrorResponse } from "@/types";

// Create axios instance
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle errors and token refresh
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError<ErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

        if (!refreshToken) {
          throw new Error("No refresh token");
        }

        // Call refresh endpoint
        const response = await axios.post<AuthTokens>(
          `${API_URL}/auth/refresh`,
          { refresh_token: refreshToken },
        );

        const { access_token, refresh_token } = response.data;

        // Save new tokens
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh_token);

        // Retry original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
        }

        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - logout user
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);

        // Redirect to login
        window.location.href = "/login";

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
```

### 6.2 Criar src/services/auth.service.ts

```typescript
/**
 * Authentication API service
 */
import { api } from "./api";
import {
  User,
  LoginCredentials,
  RegisterData,
  AuthTokens,
  ApiResponse,
} from "@/types";

export const authService = {
  /**
   * Login with email and password
   */
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    const response = await api.post<AuthTokens>("/auth/login", credentials);
    return response.data;
  },

  /**
   * Register new user
   */
  register: async (data: RegisterData): Promise<ApiResponse<User>> => {
    const response = await api.post<ApiResponse<User>>("/auth/register", data);
    return response.data;
  },

  /**
   * Get current user
   */
  me: async (): Promise<ApiResponse<User>> => {
    const response = await api.get<ApiResponse<User>>("/auth/me");
    return response.data;
  },

  /**
   * Logout (client-side only for now)
   */
  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
  },
};
```

---

## 🔗 Etapa 7: Configurar React Query

### 7.1 Criar src/config/queryClient.ts

```typescript
/**
 * React Query configuration
 */
import { QueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      retry: 1,
      onError: (error: any) => {
        const message = error.response?.data?.message || "An error occurred";
        toast.error(message);
      },
    },
    mutations: {
      onError: (error: any) => {
        const message = error.response?.data?.message || "An error occurred";
        toast.error(message);
      },
    },
  },
});
```

---

## 🏪 Etapa 8: Configurar Zustand Store

### 8.1 Criar src/store/authStore.ts

```typescript
/**
 * Authentication store (Zustand)
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types";
import { STORAGE_KEYS } from "@/config/constants";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  // Actions
  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setUser: (user) => set({ user, isAuthenticated: true }),

      setTokens: (accessToken, refreshToken) => {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
        set({ accessToken, refreshToken });
      },

      logout: () => {
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
```

### 8.2 Criar src/store/uiStore.ts

```typescript
/**
 * UI state store
 */
import { create } from "zustand";

interface UIState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  theme: "dark" | "light";
  toggleTheme: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  theme: "dark",
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === "dark" ? "light" : "dark",
    })),
}));
```

---

## 🔧 Etapa 9: Atualizar App.tsx e main.tsx

### 9.1 Atualizar src/main.tsx

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { queryClient } from './config/queryClient';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#2a2a2a',
            color: '#fff',
            border: '1px solid #3a3a3a',
          },
        }}
      />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </React.StrictMode>
);
```

### 9.2 Atualizar src/App.tsx

```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Placeholder components (vamos criar depois)
function LoginPage() {
  return <div className="p-8">Login Page</div>;
}

function DashboardPage() {
  return <div className="p-8">Dashboard Page</div>;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

---

## 🧪 Etapa 10: Testar Setup

```bash
# Limpar e reinstalar
rm -rf node_modules package-lock.json
npm install

# Iniciar dev server
npm run dev

# Deve abrir em http://localhost:5173
# Você deve ver "Login Page" com fundo dark
```

---

## ✅ Checklist de Conclusão

- [ ] Projeto Vite criado
- [ ] Todas dependências instaladas
- [ ] Tailwind configurado (dark theme)
- [ ] Estrutura de diretórios criada
- [ ] Types TypeScript definidos
- [ ] Axios configurado com interceptors
- [ ] React Query configurado
- [ ] Zustand stores criados
- [ ] Providers no main.tsx
- [ ] App renderizando com rotas básicas
- [ ] Dev server funcionando

---

## 🚀 Próximo Passo

Frontend base configurado! 🎉

**Próximo:** [12-COMPONENTS.md](12-COMPONENTS.md) - Criar Component Library

---

**Tempo gasto:** ~4-5 horas
**Próxima sessão:** Component Library
